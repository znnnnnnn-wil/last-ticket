package cn.sealive;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import java.util.*;

@Component
final class Rules {
    private final JdbcTemplate db;
    Rules(JdbcTemplate db){ this.db=db; }
    record Play(int stage,ObjectNode c,int variant) {}
    record Verdict(List<Boolean> tests,List<?> frames,boolean ok,String winner,String method) {}
    static void check(boolean b){if(!b)throw new IllegalArgumentException();}
    static int num(JsonNode n,int low,int high){
        check(n!=null&&n.isInt()&&n.intValue()>=low&&n.intValue()<=high);
        return n.intValue();
    }
    static int[] vector(JsonNode n,int size,int max){
        check(n!=null&&n.isArray()&&n.size()==size);
        int[] v=new int[size];
        for(int i=0;i<size;i++)v[i]=num(n.get(i),0,max);
        return v;
    }
    static boolean flag(JsonNode n,String name){
        check(n.path(name).isBoolean());
        return n.get(name).booleanValue();
    }
    Verdict run(Play play){
        ObjectNode c=play.c();
        int v=play.variant();
        check(c!=null&&c.toString().length()<500&&v>=0);
        List<Boolean> tests=new ArrayList<>();
        List<?> frames=List.of();
        String method,winner="";
        boolean valid=true;
        switch(play.stage()){
            case 1 -> {
                check(c.size()==3&&v==0);
                String order=c.path("order").asText();
                check(BoxOffice.INPUTS.contains(order));
                int cover=num(c.get("cover"),0,2);
                boolean recheck=flag(c,"recheck");
                try(var counter=new BoxOffice()){
                    for(var sequence:BoxOffice.INPUTS){
                        var trace=counter.run(sequence,cover,recheck);
                        var end=trace.get(trace.size()-1);
                        tests.add(end.sold()==1);
                        if(sequence.equals(order)){frames=trace;winner=end.winner();}
                    }
                }
                method="Java 双线程 · 6 种调度";
            }
            case 2 -> {
                check(c.size()==2&&v<3);
                int[] lanes=vector(c.get("lanes"),4,2);
                check(lanes[1]!=2&&lanes[3]!=2);
                boolean joined=flag(c,"joined");
                int[][] inputs={{0,0,2,2,1,3},{2,2,0,0,3,1},{3,0,2,0,2,1}};
                for(int j=0;j<inputs.length;j++){
                    var trace=bridge(lanes,joined,inputs[j]);
                    var end=trace.get(trace.size()-1);
                    tests.add(trace.size()<=4&&end.stamps()==4&&!end.duplicate());
                    if(j==v)frames=trace;
                }
                method="Java 双队列 · 3 组到达顺序";
            }
            case 3 -> {
                check(c.size()==4&&v<4);
                int stamp=num(c.get("stamp"),0,1);
                boolean ledger=flag(c,"ledger"),fan=flag(c,"fan"),retry=flag(c,"retry");
                for(int j=0;j<4;j++){
                    var trace=refund(stamp,ledger,fan,retry,j);
                    var end=trace.get(trace.size()-1);
                    tests.add(end.ack()&&end.paid()==(j==3?2:1));
                    if(j==v)frames=trace;
                }
                method="H2 退款账本 · 4 组投递记录";
            }
            case 4 -> {
                check(c.size()==3&&v==0);
                boolean seat=flag(c,"seat"),seal=flag(c,"seal"),live=flag(c,"live");
                String[] tags={"旧票","候补票","邻座票","再次退票","最新门票"};
                int[] versions={1,2,2,2,3};
                List<Object> timeline=new ArrayList<>();
                timeline.add(Map.of("tag","放入票根","current",2));
                for(int i=0;i<5;i++){
                    int version=versions[i],current=i<3?2:3;
                    boolean pass=(!seat||i!=2)&&(!seal||version==(live?current:2));
                    boolean expected=i==1||i==4;
                    tests.add(pass==expected);
                    timeline.add(Map.of("tag",tags[i],"seat",i==2?"B13":"B12","current",current,
                            "v",version,"pass",pass,"expected",expected,"ok",pass==expected));
                }
                frames=timeline;method="Java 票印校验 · 5 次过闸";
            }
            case 5 -> {
                check(c.size()==3&&v==0&&c.path("ghost").isTextual());
                int l=num(c.get("L"),-1,7),r=num(c.get("R"),-1,7);
                String ghost=c.get("ghost").textValue();
                check(ghost.isEmpty()||ghost.equals("L")&&l>=1||ghost.equals("R")&&r>=1);
                tests=List.of(l>=0,r>=0,!ghost.isEmpty()&&l==r);
                List<Object> track=new ArrayList<>();
                for(int i=0;i<8;i++)track.add(Map.of("beat",i,"L",l==i,"R",r==i));
                frames=track;method="Java 双轨校验 · 8 拍";
            }
            case 7 -> {
                check(c.size()==2&&v<90);
                int[] keys=vector(c.get("locks"),3,1);
                int pattern=num(c.get("pattern"),0,2);
                for(int i=0;i<90;i++){
                    var trace=new Lab(keys,pattern).run(Lab.orders.get(i));
                    tests.add(trace.get(trace.size()-1).count()==2);
                    if(i==v)frames=trace;
                }
                valid=Arrays.stream(keys).distinct().count()==2;
                method="Java 预约实验 · 90 种调度";
            }
            default -> throw new IllegalArgumentException();
        }
        return new Verdict(tests,frames,valid&&!tests.contains(false),winner,method);
    }

    record Stamp(List<List<Integer>> queues,List<Integer> used,int stamps,boolean duplicate,Integer[] hit,boolean[] accepted){}
    static List<Stamp> bridge(int[] lanes,boolean joined,int[] order){
        var queues=List.of(new ArrayDeque<Integer>(),new ArrayDeque<Integer>());
        Set<Integer> seen=new HashSet<>(),used=new LinkedHashSet<>();
        for(int id:order)queues.get(lanes[id]==2?(seen.add(id)?0:1):lanes[id]).add(id);
        int stamps=0;
        boolean duplicate=false;
        var frames=new ArrayList<Stamp>();
        Integer[] hit=new Integer[2];boolean[] accepted={};
        while(true){
            frames.add(new Stamp(queues.stream().map(List::copyOf).toList(),List.copyOf(used),stamps,duplicate,hit,accepted));
            if(queues.stream().allMatch(Queue::isEmpty))return frames;
            boolean wait=joined&&!queues.get(0).isEmpty();
            hit=new Integer[]{queues.get(0).poll(),wait?null:queues.get(1).poll()};
            accepted=new boolean[2];
            for(int i=0;i<2;i++)accepted[i]=hit[i]!=null&&!used.contains(hit[i]);
            for(int i=0;i<2;i++)if(accepted[i]){
                stamps++;
                if(!used.add(hit[i]))duplicate=true;
            }
        }
    }

    record Mail(String action,int paid,boolean ack,String id,String key,int n,boolean replay){}
    private List<Mail> refund(int stamp,boolean ledger,boolean fan,boolean retry,int fault){
        String batch=UUID.randomUUID().toString();
        var frames=new ArrayList<Mail>();
        int paid=0;
        frames.add(new Mail("待退票",0,false,"","",0,false));
        for(String id:fault==3?List.of("R42","R43"):List.of("R42")){
            boolean ack=false;
            for(int n=0;n<2;n++){
                String key=stamp==0?id:id+"-"+(n+1);
                frames.add(new Mail(n==0?"发出退票":"重新投递",paid,ack,id,key,n,false));
                if(n==0&&fault==1){
                    frames.add(new Mail("去信丢失",paid,false,id,key,n,false));
                }else{
                    String receipt=ledger?key:key+"#"+n;
                    int inserted=db.update("insert into refunds(batch,receipt,order_id) select ?,?,? where not exists (select 1 from refunds where batch=? and receipt=?)",
                            batch,receipt,id,batch,receipt);
                    paid=db.queryForObject("select count(*) from refunds where batch=?",Integer.class,batch);
                    frames.add(new Mail(inserted==0?"只补回执":"退回代币",paid,ack,id,key,n,inserted==0));
                    ack=!(n==0&&fault==0&&fan);
                    frames.add(new Mail(ack?"回执送达":"回执吹走",paid,ack,id,key,n,false));
                }
                if((ack&&!(fault==2&&n==0))||(!ack&&!retry))break;
            }
            if(!ack)break;
        }
        db.update("delete from refunds where batch=?",batch);
        return frames;
    }
}
