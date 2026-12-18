import test from "node:test";
import assert from "node:assert/strict";
import { parseRequest } from "../app/requests";
import { categories, callTimes, localInstant } from "../app/inquiry";
import { services, serviceNames } from "../app/directory";
import { commissions } from "../app/commissions";
import { dimensions, projects } from "../app/projects";

const base = { id:"73333222-9d31-49fc-a2c2-d71b110fcbd8", name:" Test ",email:"studio-test@example.com",
  language:"en", website:"", references:"", project:"Other", description:"" };
const call = {...base,kind:"call",zone:"America/New_York", time:"2099-01-04T21:00:00.000Z"};
const brief = {...base,company:"",country:"",description:"Launching our first product.",budget:"",launch:""};

test("A rough idea needs no services, budget, notes or references",()=>{
  for(const language of ["en","es"]){
    const result = parseRequest({...call,language});
    assert.ok(result.success);
    assert.equal(result.data.project,"Intro call");
    assert.equal(result.data.name,"Test");
    assert.ok(result.data.description.includes(call.zone));
    assert.ok(result.data.description.includes("Santa Cruz"));
    assert.ok(result.data.description.includes(call.time));
  }
});
test("Reject a past or malformed request, even with JavaScript bypassed",()=>{
  for(const patch of [{zone:"Mars/Nowhere"},{zone:""},{time:"2030-02-31"},{time:new Date(0).toISOString()},{time:undefined},{name:" "},
    {email:"unknown"},{website:"spam"},{description:"a".repeat(601)},{references:"1".repeat(801)},{kind:"invented"},{project:"Creative things"}]){
    assert.equal(parseRequest({...call,...patch}).success,false,JSON.stringify(patch).slice(0,64));
  }
  assert.equal(localInstant("2028-02-31","15:00"),null);
  assert.equal(localInstant("2028-02-01","25:00"),null);
});
test("Client clock handles US seasonal time and day boundaries",()=>{
  const ny = "America/New_York";
  const jan = callTimes(new Date("2028-01-12T16:00Z"),ny,false);
  assert.match(jan.local,/11:00/);
  assert.match(jan.studio,/12:00/);
  const jul = callTimes(new Date("2028-07-12T16:00Z"),ny,false);
  assert.match(jul.local,/12:00/);
  assert.match(jul.studio,/12:00/);
  const midnight = callTimes(new Date("2028-07-12T05:00Z"),"America/Los_Angeles",false);
  assert.match(midnight.local,/Jul 11/);
  assert.match(midnight.studio,/Jul 12/);
});
test("All service mixes are valid for calls and briefs, with the board attached",()=>{
  for(let mask=0;mask<1<<categories.length;mask++){
    const project=categories.filter((_,i)=>(mask&(1<<i))).map(([en])=>en).join(" + ")||"Other";
    for(const item of [brief,call]){
      const result = parseRequest({...item,project,references:"https://example.org/#board=apego"});
      assert.ok(result.success);
      assert.ok(result.data.references.endsWith("apego"));
      if(mask) assert.ok(result.data.project.includes(project));
    }
  }
  assert.ok(!parseRequest({...brief,project:"Branding + Branding"}).success);
  assert.ok(!parseRequest({...brief,description:" "}).success);
});
test("Every service has two routes, a proposal and real portfolio examples",()=>{
  assert.equal(services.length,categories.length);
  assert.equal(serviceNames.length,categories.length);
  assert.equal(commissions.length,categories.length);
  for(const [id,service] of services.entries()){
    assert.ok(service.paths[0].startsWith("/services/"));
    assert.ok(service.paths[1].startsWith("/es/servicios/"));
    for(const [slug,photo,inset] of commissions[id].prints){
      assert.ok(projects.find(p=>p.slug===slug)?.categories.includes(id));
      for(const src of [photo,inset,service.picture]) assert.ok(dimensions(src)[0]>0);
    }
  }
});
