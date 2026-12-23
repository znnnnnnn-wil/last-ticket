package cn.sealive;
import java.util.*;

final class Lab {
    static final List<String> orders=new ArrayList<>();
    static { sequence(""); }
    static void sequence(String prefix){
        if(prefix.length()==6){orders.add(prefix);return;}
        for(int i=0;i<3;i++){
            char id=(char)('A'+i);
            if(prefix.chars().filter(c->c==id).count()<2)sequence(prefix+id);
        }
    }
    record Reservation(int id,String action,Boolean[] read,Boolean[] out,int[] owners,int count){}
    final int[] locks,jobs,owners={-1,-1};
    final Boolean[] read=new Boolean[3],out=new Boolean[3];
    final Set<Integer> busy=new HashSet<>();
    final List<Integer> waiting=new ArrayList<>();
    final List<Reservation> frames=new ArrayList<>();
    Lab(int[] locks,int pattern){
        this.locks=locks;
        this.jobs=new int[][]{{0,1,0},{0,0,1},{0,1,1}}[pattern];
    }
    void snap(int id,String action){
        frames.add(new Reservation(id,action,read.clone(),out.clone(),owners.clone(),Collections.frequency(Arrays.asList(out),true)));
    }
    void step(int id){
        int key=locks[id];
        if(owners[key]!=-1&&owners[key]!=id){
            waiting.add(id);snap(id,"等钥匙");
        }else if(read[id]==null){
            owners[key]=id;
            read[id]=!busy.contains(jobs[id]);snap(id,read[id]?"查到空闲":"查到已占");
        }else{
            out[id]=read[id];owners[key]=-1;busy.add(jobs[id]);
            snap(id,out[id]?"预约成功":"加入候补");
            for(int i=0;i<waiting.size();){
                int next=waiting.get(i),owner=owners[locks[next]];
                if(owner!=-1&&owner!=next){i++;continue;}
                waiting.remove(i);step(next);
            }
        }
    }
    List<Reservation> run(String order){
        snap(-1,"预约开始");
        for(int i=0;i<order.length();i++)step(order.charAt(i)-'A');
        return frames;
    }
}
