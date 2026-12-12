"use strict";
var KEY="tousi140tasks",filter="all",editing=null,sortMode="new";
function el(id){return document.getElementById(id)}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}}
function save(t){localStorage.setItem(KEY,JSON.stringify(t))}
var tasks=load();
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
function today(){return new Date().toISOString().slice(0,10)}
function render(){
  var q=el("search").value.trim().toLowerCase();
  var view=tasks.filter(function(t){
    if(filter==="active"&&t.done)return false;
    if(filter==="done"&&!t.done)return false;
    if(filter==="high"&&t.priority!=="High")return false;
    return t.title.toLowerCase().indexOf(q)>=0;
  });
  if(sortMode==="due")view=view.slice().sort(function(x,y){return (x.due||"9999").localeCompare(y.due||"9999")});
  if(sortMode==="pri"){var w={High:0,Medium:1,Low:2};view=view.slice().sort(function(x,y){return w[x.priority]-w[y.priority]})}
  var ul=el("list");ul.innerHTML="";
  view.forEach(function(t){
    var li=document.createElement("li");if(t.done)li.className="done";
    var overdue=t.due&&!t.done&&t.due<today();
    li.innerHTML='<input type="checkbox" '+(t.done?"checked":"")+' aria-label="Mark done"><span class="t">'+esc(t.title)+'<br><span class="meta '+(overdue?"overdue":"")+'">'+(t.due?("Due "+t.due+(overdue?" (overdue)":"")):"No due date")+'</span></span><span class="pri '+t.priority+'">'+t.priority+'</span>';
    var edit=document.createElement("button");edit.className="ghost";edit.textContent="Edit";
    edit.onclick=function(){editing=t.id;el("title").value=t.title;el("priority").value=t.priority;el("due").value=t.due||"";el("submitBtn").textContent="Save changes";el("title").focus()};
    var del=document.createElement("button");del.textContent="Delete";
    del.onclick=function(){tasks=tasks.filter(function(x){return x.id!==t.id});save(tasks);render()};
    li.querySelector("input").onchange=function(e){t.done=e.target.checked;save(tasks);render()};
    li.appendChild(edit);li.appendChild(del);ul.appendChild(li);
  });
  el("empty").hidden=view.length>0;
  var done=tasks.filter(function(t){return t.done}).length;
  el("stats").textContent="Total: "+tasks.length+"  |  Active: "+(tasks.length-done)+"  |  Completed: "+done+(tasks.length?"  |  "+Math.round(done/tasks.length*100)+"% done":"");
}
el("form").onsubmit=function(e){
  e.preventDefault();
  var title=el("title").value.trim();
  if(!title){el("err").textContent="Task title cannot be empty.";return}
  el("err").textContent="";
  if(editing){
    tasks.forEach(function(t){if(t.id===editing){t.title=title;t.priority=el("priority").value;t.due=el("due").value}});
    editing=null;el("submitBtn").textContent="Add task";
  }else{
    tasks.unshift({id:Date.now()+Math.random(),title:title,priority:el("priority").value,due:el("due").value,done:false});
  }
  save(tasks);el("title").value="";el("due").value="";render();
};
el("filters").addEventListener("click",function(e){
  if(e.target.dataset&&e.target.dataset.f){filter=e.target.dataset.f;
    Array.prototype.forEach.call(el("filters").querySelectorAll("button"),function(b){b.classList.toggle("on",b===e.target)});render()}
});
el("search").addEventListener("input",render);
el("clearDone").onclick=function(){tasks=tasks.filter(function(t){return !t.done});save(tasks);render()};
el("sortBtn").onclick=function(){
  sortMode=sortMode==="new"?"due":(sortMode==="due"?"pri":"new");
  el("sortBtn").textContent="Sort: "+(sortMode==="new"?"newest first":sortMode==="due"?"due date":"priority");render();
};
render();
