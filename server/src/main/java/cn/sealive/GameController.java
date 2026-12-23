package cn.sealive;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Duration;
import java.util.*;
import static cn.sealive.Rules.check;

@RestController
@RequestMapping("/api")
public class GameController {
    private final JdbcTemplate db;
    private final Rules rules;
    private final ObjectMapper mapper;
    GameController(JdbcTemplate db,Rules rules,ObjectMapper mapper){
        this.db=db;this.rules=rules;this.mapper=mapper;
    }
    record Game(long revision,ObjectNode progress){}
    record Commit(long revision,Rules.Play play){}
    record Reply(long revision,String id,Rules.Verdict result){}

    private Game read(String player,boolean lock){
        var rows=db.query("select revision,progress from players where id=?"+(lock?" for update":""),
            (rs,i)->new Game(rs.getLong(1),parse(rs.getString(2))),player);
        return rows.isEmpty()?null:rows.get(0);
    }
    private ObjectNode parse(String json){
        try{return (ObjectNode)mapper.readTree(json);}
        catch(Exception ex){throw new IllegalStateException("bad stored progress",ex);}
    }
    private Game current(String player,long revision){
        Game g=read(player,true);
        if(g==null||g.revision()!=revision)throw new ResponseStatusException(HttpStatus.CONFLICT);
        return g;
    }
    private long update(String player,Game g){
        db.update("update players set progress=?,revision=revision+1,updated=current_timestamp where id=?",
                g.progress().toString(),player);
        return g.revision()+1;
    }
    @GetMapping("/health")
    public Map<String,Object> health(){
        return Map.of("service","last-ticket","database",db.queryForObject("select 1",Integer.class)==1);
    }
    @GetMapping("/game")
    @Transactional
    public Game load(@CookieValue(value="sea",defaultValue="") String player,HttpServletResponse response){
        response.setHeader("Cache-Control","no-store");
        Game g=read(player,false);
        if(g==null){
            player=UUID.randomUUID().toString();
            ObjectNode p=mapper.createObjectNode().put("resume",0).put("unlocked",0).put("winner","A");
            p.putObject("solutions");p.putObject("takes");p.putObject("films");
            db.update("insert into players(id,revision,progress) values(?,0,?)",player,p.toString());
            g=new Game(0,p);
        }
        response.addHeader("Set-Cookie",ResponseCookie.from("sea",player).httpOnly(true)
            .sameSite("Strict").path("/api").maxAge(Duration.ofDays(180)).build().toString());
        return g;
    }

    @PostMapping(value="/run",consumes="application/json")
    @Transactional
    public Reply run(@CookieValue("sea") String player,@RequestBody Commit request){
        var play=request.play();
        check(play!=null);
        var g=current(player,request.revision());
        ObjectNode p=g.progress();
        int stage=play.stage(),unlocked=p.get("unlocked").intValue();
        if(Math.min(stage,6)>Math.max(1,unlocked))throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var verdict=rules.run(play);
        var id=UUID.randomUUID().toString();
        var details=mapper.<ObjectNode>valueToTree(verdict);
        db.update("insert into attempts(id,player,level_id,inputs,scenario,success,details) values(?,?,?,?,?,?,?)",
            id,player,stage,play.c().toString(),play.variant(),verdict.ok(),details.toString());
        p.put("resume",stage);
        p.set("saved",mapper.valueToTree(play));
        if(verdict.ok()){
            String k=Integer.toString(stage);
            p.put("unlocked",Math.min(6,Math.max(unlocked,stage+1)));
            ((ObjectNode)p.get("solutions")).set(k,play.c());
            ((ObjectNode)p.get("takes")).put(k,play.variant());
            ((ObjectNode)p.get("films")).put(k,id);
            if(stage==1)p.put("winner",verdict.winner());
            if(stage==5)p.put("resume",6);
        }
        // Keep winning traces even after a long session.
        var films=new ArrayList<String>();
        p.get("films").forEach(f->films.add(f.asText()));
        var expired=db.queryForList("select id from attempts where player=? order by created desc,id desc offset 64 rows",String.class,player);
        for(String old:expired)if(!films.contains(old))db.update("delete from attempts where id=? and player=?",old,player);
        return new Reply(update(player,g),id,verdict);
    }

    @GetMapping("/film/{id}")
    public ObjectNode film(@CookieValue("sea") String player,@PathVariable String id){
        var rows=db.queryForList("select details from attempts where id=? and player=?",String.class,id,player);
        if(rows.isEmpty())throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return parse(rows.get(0));
    }

    @PostMapping(value="/position",consumes="application/json")
    @Transactional
    public Map<String,Long> position(@CookieValue("sea") String player,@RequestBody Position data){
        var game=current(player,data.revision());
        check(data.stage()==0||data.stage()==6&&game.progress().get("unlocked").asInt()==6);
        game.progress().put("resume",data.stage()).remove("saved");
        return Map.of("revision",update(player,game));
    }
    record Position(long revision,int stage){}
    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String,String> invalid(){return Map.of("error","invalid play");}
}
