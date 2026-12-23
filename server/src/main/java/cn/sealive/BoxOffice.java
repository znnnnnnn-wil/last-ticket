package cn.sealive;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

/** Two persistent worker threads per experiment. The director only controls scheduling.
 * Read values, lock ownership and ticket decisions all come from the workers. */
final class BoxOffice implements AutoCloseable {
    static final List<String> INPUTS = List.of("AABB","ABAB","ABBA","BAAB","BABA","BBAA");
    record Shot(String who,String action,int i,Map<String,Integer> read,Map<String,Boolean> out,
                int seat,String owner,String winner,int sold,String worker) {}
    private final Map<String, ExecutorService> workers = Map.of("A", worker("A"), "B", worker("B"));

    private static ExecutorService worker(String id) {
        return Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "ticket-" + id);
            t.setDaemon(true);
            return t;
        });
    }

    private static final class Counter {
        final ReentrantLock lock = new ReentrantLock();
        final Map<String,Integer> read = new HashMap<>();
        final Map<String,Boolean> out = new HashMap<>();
        final List<Shot> shots = new ArrayList<>();
        int seats = 1;
        String owner = "", winner = "";

        void emit(String id, String action, int i) {
            shots.add(new Shot(id, action, i, Map.copyOf(read), Map.copyOf(out), seats, owner, winner,
                Collections.frequency(out.values(),true), i < 0 ? "" : Thread.currentThread().getName()));
        }

        boolean step(String id, int i, int cover, boolean again) {
            boolean reading = !read.containsKey(id);
            if (cover == 2 && !lock.isHeldByCurrentThread()) {
                if (!lock.tryLock()) {
                    emit(id, "等锁", i);
                    return false;
                }
                owner = id;
            }
            if (reading) {
                read.put(id, seats);
                emit(id,"查票",i);
            } else {
                if (cover == 1) lock.lock();
                try {
                    if (again && lock.isHeldByCurrentThread()) read.put(id, seats);
                    boolean granted = read.get(id) == 1;
                    out.put(id,granted);
                    if (granted) {
                        seats = 0;
                        if (winner.isEmpty()) winner = id;
                    }
                    owner = "";
                    emit(id, granted ? "出票" : "候补",i);
                } finally {
                    if (lock.isHeldByCurrentThread()) lock.unlock();
                }
            }
            return true;
        }
    }

    List<Shot> run(String order,int cover,boolean again) {
        Counter counter = new Counter();
        counter.emit("","",-1);
        var waiting = new ArrayDeque<Integer>();
        for (int i=0;i<4;i++) {
            if (!dispatch(counter,order,i,cover,again)) waiting.addLast(i);
            // ABBA can queue both of B's operations. Once B takes the lock,
            // its own pending commit must still be allowed to run.
            while (!waiting.isEmpty() && (counter.owner.isEmpty()
                    || order.charAt(waiting.peekFirst()) == counter.owner.charAt(0))) {
                int index = waiting.removeFirst();
                if (!dispatch(counter,order,index,cover,again)) throw new IllegalStateException("blocked turn");
            }
        }
        if (!waiting.isEmpty() || counter.out.size()!=2 || counter.lock.isLocked())
            throw new IllegalStateException("incomplete schedule");
        return counter.shots;
    }

    private boolean dispatch(Counter counter,String order,int i,int cover,boolean again) {
        String id = order.substring(i,i+1);
        try {
            return workers.get(id).submit(() -> counter.step(id,i,cover,again)).get(2,TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        } catch (ExecutionException | TimeoutException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override public void close() {
        workers.values().forEach(ExecutorService::shutdownNow);
    }
}
