package cn.sealive;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:rules")
class RulesTest {
    @Autowired Rules rules;
    @Autowired JdbcTemplate db;
    private final ObjectMapper mapper = new ObjectMapper();

    @Test void delayedCommitCanUseItsOwnLock(){
        try(BoxOffice office=new BoxOffice()){
            for(String order:BoxOffice.INPUTS){
                var shots=office.run(order,2,false);
                assertEquals(1,shots.get(shots.size()-1).sold());
                assertEquals(order.substring(0,1),shots.get(shots.size()-1).winner());
            }
            assertEquals(2,office.run("ABAB",1,false).get(4).sold());
            assertEquals("B",office.run("ABBA",1,true).get(4).winner());
            assertEquals(7,office.run("BAAB",2,false).size());
        }
    }
    @Test void refundLedger(){
        ObjectNode c=mapper.createObjectNode().put("retry",true).put("fan",true).put("ledger",true).put("stamp",0);
        for(int i=0;i<4;i++)assertTrue(rules.run(new Rules.Play(3,c,i)).ok());
        c.put("stamp",1);
        assertFalse(rules.run(new Rules.Play(3,c,0)).ok());
        assertEquals(0,db.queryForObject("select count(*) from refunds",Integer.class));
    }
    @Test void everyScheduleCompletes(){
        assertEquals(90,new HashSet<>(Lab.orders).size());
        for(String order:Lab.orders){
            var trace=new Lab(new int[]{1,0,1},0).run(order);
            assertEquals(2,trace.get(trace.size()-1).count());
        }
    }
}
