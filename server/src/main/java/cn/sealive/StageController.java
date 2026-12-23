package cn.sealive;

import java.util.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StageController {
    @GetMapping("/stage/festival")
    public Map<String,Object> festival() {
        var data = new LinkedHashMap<String,Object>();
        for (int extra=0; extra<2; extra++) {
            var line = new ArrayDeque<>(List.of(0,1,2,3));
            var waves = new ArrayList<List<Integer>>();
            for (int beat=0; beat<2; beat++) {
                var wave = new ArrayList<Integer>();
                for (int lane=0; lane<=extra && !line.isEmpty(); lane++) wave.add(line.remove());
                waves.add(wave);
            }
            data.put("queue"+extra, Map.of("frames",waves,"remaining",line));
            var scans = new ArrayList<Map<String,Boolean>>();
            boolean hole=false;
            for(int pass=0; pass<(extra==1?4:2); pass++) {
                boolean accept=!hole;
                hole=extra==1;
                scans.add(Map.of("admit",accept,"hole",hole));
            }
            data.put("ticket"+extra,scans);
        }
        for(int position=0; position<3; position++) {
            var ledger = new HashSet<String>();
            int balance = 0;
            var receipts = new ArrayList<Map<String,Object>>();
            for(int i=0; i<(position==2?12:2); i++) {
                String bill=i==11?"038":"037";
                String origin=i==0?"counter":"copier";
                boolean checked = position==2 || (position==1 && origin.equals("counter"));
                boolean pay = !checked || ledger.add(bill);
                if(pay) balance++;
                receipts.add(Map.of("bill",bill,"origin",origin,"checked",checked,
                                    "pay",pay,"balance",balance,"seat",i==11?"D05":"B12"));
            }
            data.put("refund"+position,receipts);
        }
        var cache = new ArrayList<Map<String,Object>>();
        int local = 1;
        for (String step : List.of("offline","connected","evict","sync")) {
            if(step.equals("evict")) local=0;
            if(step.equals("sync")) local=2;
            cache.add(Map.of("online",!step.equals("offline"),"local",local,"old",local==1,"fresh",local==2));
        }
        data.put("cache",cache);
        for(int a=0;a<2;a++) for(int b=0;b<2;b++)
            data.put("rig"+a+b,rig(new int[]{a,b},-1));
        for(int side=0;side<2;side++) data.put("yield"+side,rig(new int[]{0,1},side));
        return data;
    }

    private Map<String,Object> rig(int[] order,int give) {
        int[] owners={-1,-1};
        boolean[] done={false,false};
        var frames=new ArrayList<Map<String,Object>>();
        while(true) {
            frames.add(Map.of("owners",owners.clone(),"done",done.clone()));
            if(done[0] && done[1]) return Map.of("frames",frames,"blocked",false);
            boolean moved=false;
            for(int side=0;side<2;side++) {
                if(done[side]) continue;
                if(owners[0]==side && owners[1]==side) {
                    Arrays.fill(owners,-1);
                    done[side]=true;
                    moved=true;
                    break;
                }
                int first=order[side], want=owners[first]==side?1-first:first;
                if(owners[want]==-1) {owners[want]=side;moved=true;}
            }
            if(!moved) {
                if(give<0) return Map.of("frames",frames,"blocked",true);
                owners[owners[0]==give?0:1]=1-give;
                give=-1;
            }
        }
    }

    // Pre-roll the small, finite set of histories. Scrubbing never blocks on HTTP.
    @GetMapping("/stage/runs")
    public Map<String,List<BoxOffice.Shot>> runs() {
        var result = new LinkedHashMap<String,List<BoxOffice.Shot>>();
        try (var office = new BoxOffice()) {
            for (int gate = 0; gate <= 2; gate++)
                for (String order : BoxOffice.INPUTS)
                    result.put(gate + order, office.run(order, gate, false));
        }
        return result;
    }
}
