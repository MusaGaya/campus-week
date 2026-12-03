const STORAGE_KEY = "campus-week-items-v1";
const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const SHORT_DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

class StudyItem {
  constructor({id,title,type,day,date,time="",note="",completed=false}) {
    this.id=id||(crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(16).slice(2)}`);
    this.title=title.trim(); this.type=type; this.day=Number(day); this.date=date;
    this.time=time; this.note=note.trim(); this.completed=Boolean(completed);
  }
  get dateObject() {
    // Parse date-only values in local time to avoid UTC date shifts.
    const [year,month,day]=this.date.split("-").map(Number);
    return new Date(year,month-1,day);
  }
  get isDue() { return this.date===StudyItem.todayString(); }
  get isOverdue() { return !this.completed&&this.date<StudyItem.todayString(); }
  static todayString() {
    const now=new Date(),year=now.getFullYear();
    const month=String(now.getMonth()+1).padStart(2,"0");
    const day=String(now.getDate()).padStart(2,"0");
    return `${year}-${month}-${day}`;
  }
}

class StudyPlanner {
  constructor() {
    this.items=this.load(); this.activeDay="all"; this.activeType="all";
    this.list=document.querySelector("#studyList");
    this.emptyState=document.querySelector("#emptyState");
    this.dialog=document.querySelector("#itemDialog");
    this.form=document.querySelector("#itemForm");
    this.bindEvents(); this.updateDateLabels(); this.render();
  }
  load() {
    try {
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
      return saved.map(item=>new StudyItem(item));
    } catch(error) { console.warn("Saved planner data could not be read:",error); return []; }
  }
  save() {
    localStorage.setItem(STORAGE_KEY,JSON.stringify(this.items));
    document.querySelector("#savedStatus").textContent="SAVED ON THIS DEVICE";
  }
  bindEvents() {
    document.querySelector("#openFormButton").addEventListener("click",()=>this.openForm());
    document.querySelector("#emptyAddButton").addEventListener("click",()=>this.openForm());
    document.querySelector("#closeFormButton").addEventListener("click",()=>this.dialog.close());
    document.querySelector("#cancelFormButton").addEventListener("click",()=>this.dialog.close());
    document.querySelector("#dayFilters").addEventListener("click",event=>{
      const button=event.target.closest("[data-day]"); if(!button)return;
      this.activeDay=button.dataset.day;
      document.querySelectorAll(".day-filter").forEach(filter=>filter.classList.toggle("selected",filter===button));
      this.render();
    });
    document.querySelector("#typeFilter").addEventListener("change",event=>{this.activeType=event.target.value;this.render();});
    this.form.addEventListener("submit",event=>this.handleSubmit(event));
    this.list.addEventListener("click",event=>this.handleListAction(event));
    this.dialog.addEventListener("click",event=>{if(event.target===this.dialog)this.dialog.close();});
  }
  updateDateLabels() {
    const now=new Date();
    document.querySelector("#todayLabel").textContent=`${SHORT_DAYS[now.getDay()].toUpperCase()} · ${MONTHS[now.getMonth()].toUpperCase()} ${now.getDate()}`;
    document.querySelector("#dateLine").textContent=now.toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric",year:"numeric"}).toUpperCase();
    const start=new Date(now.getFullYear(),0,1);
    const week=Math.ceil((((now-start)/86400000)+start.getDay()+1)/7);
    document.querySelector("#weekNumber").textContent=String(week).padStart(2,"0");
  }
  openForm(item=null) {
    this.form.reset();
    document.querySelector("#itemId").value=item?.id||"";
    document.querySelector("#formTitle").innerHTML=item?"Edit planner item<span>.</span>":"New planner item<span>.</span>";
    document.querySelector("#formEyebrow").textContent=item?"MAKE A QUICK CHANGE":"ADD SOMETHING TO YOUR WEEK";
    document.querySelector("#saveItemButton").innerHTML=item?"Update item <span>↗</span>":"Save item <span>↗</span>";
    document.querySelector("#itemTitle").value=item?.title||"";
    document.querySelector("#itemType").value=item?.type||"class";
    document.querySelector("#itemDay").value=item?String(item.day):String(new Date().getDay()||1);
    document.querySelector("#itemDate").value=item?.date||StudyItem.todayString();
    document.querySelector("#itemTime").value=item?.time||"";
    document.querySelector("#itemNote").value=item?.note||"";
    this.dialog.showModal(); document.querySelector("#itemTitle").focus();
  }
  handleSubmit(event) {
    event.preventDefault();
    const id=document.querySelector("#itemId").value;
    const item=new StudyItem({
      id:id||undefined,
      title:document.querySelector("#itemTitle").value,
      type:document.querySelector("#itemType").value,
      day:document.querySelector("#itemDay").value,
      date:document.querySelector("#itemDate").value,
      time:document.querySelector("#itemTime").value,
      note:document.querySelector("#itemNote").value,
      completed:this.items.find(entry=>entry.id===id)?.completed||false
    });
    if(id)this.items=this.items.map(entry=>entry.id===id?item:entry);
    else this.items=[...this.items,item];
    this.save(); this.dialog.close(); this.render();
  }
  handleListAction(event) {
    const button=event.target.closest("[data-action]"); if(!button)return;
    const {action,id}=button.dataset;
    const item=this.items.find(entry=>entry.id===id); if(!item)return;
    if(action==="toggle")item.completed=!item.completed;
    else if(action==="edit"){this.openForm(item);return;}
    else if(action==="delete"){
      if(!window.confirm(`Remove "${item.title}" from your planner?`))return;
      this.items=this.items.filter(entry=>entry.id!==id);
    }
    this.save(); this.render();
  }
  getVisibleItems() {
    return this.items
      .filter(item=>this.activeDay==="all"||item.day===Number(this.activeDay))
      .filter(item=>this.activeType==="all"||item.type===this.activeType)
      .sort((a,b)=>{
        if(a.completed!==b.completed)return Number(a.completed)-Number(b.completed);
        if(a.date!==b.date)return a.date.localeCompare(b.date);
        return (a.time||"99:99").localeCompare(b.time||"99:99");
      });
  }
  render() {
    const visibleItems=this.getVisibleItems();
    this.list.innerHTML=visibleItems.map(item=>this.itemMarkup(item)).join("");
    this.emptyState.hidden=visibleItems.length>0; this.list.hidden=visibleItems.length===0;
    const total=this.items.length;
    const completed=this.items.filter(item=>item.completed).length;
    const needsAttention=this.items.filter(item=>!item.completed&&(item.isDue||item.isOverdue)).length;
    document.querySelector("#totalCount").textContent=String(total).padStart(2,"0");
    document.querySelector("#doneCount").textContent=String(completed).padStart(2,"0");
    document.querySelector("#doneTotal").textContent=String(total).padStart(2,"0");
    document.querySelector("#dueCount").textContent=String(needsAttention).padStart(2,"0");
    document.querySelector("#itemCount").textContent=`${visibleItems.length} ${visibleItems.length===1?"ITEM":"ITEMS"}`;
    const dayLabel=this.activeDay==="all"?"ALL DAYS":DAY_NAMES[Number(this.activeDay)].toUpperCase();
    document.querySelector("#listLabel").textContent=this.activeType==="all"?dayLabel:`${dayLabel} · ${this.activeType.toUpperCase()}S`;
  }
  itemMarkup(item) {
    const date=item.dateObject,dateLabel=String(date.getDate()),monthLabel=MONTHS[date.getMonth()];
    const timeLabel=item.time?new Date(`2000-01-01T${item.time}`).toLocaleTimeString("en",{hour:"numeric",minute:"2-digit"}):"Time not set";
    const dayLabel=DAY_NAMES[item.day];
    const statusLabel=item.isOverdue?'<span class="overdue-label">OVERDUE</span>':item.isDue&&!item.completed?'<span class="overdue-label">DUE TODAY</span>':"";
    const safeTitle=this.escapeHTML(item.title),safeNote=this.escapeHTML(item.note);
    return `
      <article class="study-item ${item.completed?"is-done":""}">
        <div class="date-block"><span class="date-day">${dateLabel}</span><span class="date-month">${monthLabel}</span></div>
        <div class="item-main"><div class="item-topline"><span class="item-title">${safeTitle}</span><span class="type-tag type-${item.type}">${item.type}</span>${statusLabel}</div>
          <div class="item-subline"><span>${dayLabel}</span><span class="separator">•</span><span>${timeLabel}</span></div>${safeNote?`<p class="item-note">${safeNote}</p>`:""}
        </div>
        <div class="item-actions">
          <button class="action-button complete" data-action="toggle" data-id="${item.id}" type="button" aria-label="${item.completed?"Mark as not done":"Mark as done"}" title="${item.completed?"Undo":"Mark done"}">${item.completed?"↶":"✓"}</button>
          <button class="action-button" data-action="edit" data-id="${item.id}" type="button" aria-label="Edit ${safeTitle}" title="Edit">✎</button>
          <button class="action-button" data-action="delete" data-id="${item.id}" type="button" aria-label="Delete ${safeTitle}" title="Delete">×</button>
        </div>
      </article>`;
  }
  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g,character=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[character]));
  }
}
document.addEventListener("DOMContentLoaded",()=>new StudyPlanner());
