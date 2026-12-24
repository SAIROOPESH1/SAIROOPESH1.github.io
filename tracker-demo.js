'use strict';
// A self-contained demonstration using fictional data, never connected to the real MERN API.
const trackerDialog = document.querySelector('#tracker-dialog');
const trackerStatuses = ['Saved','Applied','Assessment','Interview','Offer','Rejected'];
const trackerFind = selector => trackerDialog.querySelector(selector);
const trackerEsc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const trackerDate = offset => {
 const d = new Date(); d.setUTCDate(d.getUTCDate()+offset); return d.toISOString().slice(0,10);
};
const trackerOptions = chosen => trackerStatuses.map(s=>'<option '+(s===chosen?'selected ':'')+'value="'+s+'">'+s+'</option>').join('');
const trackerSample = () => [
 {id:1,company:'Atlas Labs',role:'AI Engineering Intern',deadline:trackerDate(2),status:'Assessment'},
 {id:2,company:'Nova Systems',role:'Software Engineer Intern',deadline:trackerDate(5),status:'Interview'},
 {id:3,company:'Orbit Tech',role:'Frontend Developer Intern',deadline:trackerDate(9),status:'Applied'},
 {id:4,company:'Cedar Analytics',role:'Data Science Intern',deadline:trackerDate(-2),status:'Assessment'},
 {id:5,company:'Vertex Studio',role:'Full-stack Developer Intern',deadline:trackerDate(15),status:'Saved'}
];
let trackerRecords=trackerSample(),trackerNext=6,trackerEditing=null,trackerDeleting=null;
const trackerEditor=trackerFind('#tracker-editor'), trackerSearch=trackerFind('#tracker-search'), trackerFilter=trackerFind('#tracker-filter'),trackerSort=trackerFind('#tracker-sort');
trackerFilter.insertAdjacentHTML('beforeend',trackerOptions(''));
trackerEditor.elements.status.innerHTML=trackerOptions('Saved');
function openTrackerDemo(){
 if(!trackerDialog.open)trackerDialog.showModal();
 renderTracker();
}
function deadlineNote(record){
 if(['Offer','Rejected'].includes(record.status)) return '';
 return record.deadline<trackerDate(0)?'<small class="deadline-warning">Overdue</small>':record.deadline<=trackerDate(6)?'<small class="deadline-soon">Upcoming</small>':'';
}
function renderTracker(){
 const q=trackerSearch.value.trim().toLowerCase();
 const filtered=trackerRecords.filter(r=>(r.company+' '+r.role).toLowerCase().includes(q)&&(trackerFilter.value==='all'||r.status===trackerFilter.value)).sort((a,b)=>trackerSort.value==='asc'?a.deadline.localeCompare(b.deadline):b.deadline.localeCompare(a.deadline));
 const stats=[['Applications',trackerRecords.length],['Upcoming',trackerRecords.filter(r=>!['Offer','Rejected'].includes(r.status)&&r.deadline>=trackerDate(0)&&r.deadline<=trackerDate(6)).length],['Assessments',trackerRecords.filter(r=>r.status==='Assessment').length],['Interviews',trackerRecords.filter(r=>r.status==='Interview').length]];
 trackerFind('#tracker-stats').innerHTML=stats.map(([name,n])=>'<div><strong>'+n+'</strong><span>'+name+'</span></div>').join('');
 trackerFind('#tracker-rows').innerHTML=filtered.length?filtered.map(r=>'<tr><td><strong>'+trackerEsc(r.company)+'</strong><small>'+trackerEsc(r.role)+'</small></td><td>'+trackerEsc(r.deadline)+deadlineNote(r)+'</td><td><select class="tracker-stage" data-id="'+r.id+'" aria-label="Stage for '+trackerEsc(r.company)+'">'+trackerOptions(r.status)+'</select></td><td><div class="tracker-row-actions"><button class="quiet" data-edit="'+r.id+'" aria-label="Edit '+trackerEsc(r.company)+'">Edit</button>'+(trackerDeleting===r.id?'<button class="quiet tracker-danger" data-confirm="'+r.id+'">Confirm delete</button><button class="quiet" data-cancel-delete>Cancel</button>':'<button class="quiet tracker-danger" data-delete="'+r.id+'" aria-label="Delete '+trackerEsc(r.company)+'">Delete</button>')+'</div></td></tr>').join(''):'<tr><td colspan="4" class="tracker-empty">No matching applications. Change filters or add an application.</td></tr>';
 trackerFind('#tracker-count').textContent=filtered.length+' of '+trackerRecords.length+' sample applications';
}
function editTracker(id){
 const r=trackerRecords.find(x=>x.id===id);
 trackerEditing=r?r.id:null;
 trackerEditor.reset();trackerEditor.elements.status.value='Saved';trackerEditor.elements.deadline.value=trackerDate(7);
 if(r){for(const key of ['company','role','deadline','status'])trackerEditor.elements[key].value=r[key]}
 trackerFind('#tracker-editor-title').textContent=r?'Edit application':'Add application';trackerEditor.hidden=false;trackerEditor.elements.company.focus();
}
function closeTrackerEditor(){trackerEditor.hidden=true;trackerEditing=null;trackerEditor.reset()}
trackerFind('#tracker-add').addEventListener('click',()=>editTracker(null));
trackerFind('#tracker-cancel').addEventListener('click',closeTrackerEditor);
trackerEditor.addEventListener('submit',e=>{
 e.preventDefault();
 const form=new FormData(trackerEditor);
 const company=String(form.get('company')).trim(),role=String(form.get('role')).trim();
 if(!company||!role){trackerEditor.elements[!company?'company':'role'].focus();return;}
 const record={id:trackerEditing??trackerNext++,company,role,deadline:String(form.get('deadline')),status:String(form.get('status'))};
 if(trackerEditing!==null)trackerRecords=trackerRecords.map(r=>r.id===trackerEditing?record:r);else trackerRecords.push(record);
 closeTrackerEditor();trackerSearch.value='';trackerFilter.value='all';renderTracker();
});
trackerFind('#tracker-rows').addEventListener('change',e=>{
 if(!e.target.matches('.tracker-stage'))return;
 const r=trackerRecords.find(x=>x.id===Number(e.target.dataset.id));
 if(r&&trackerStatuses.includes(e.target.value)){r.status=e.target.value;renderTracker();}
});
trackerFind('#tracker-rows').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.edit){editTracker(Number(b.dataset.edit));return}
 if(b.dataset.delete)trackerDeleting=Number(b.dataset.delete);
 else if(b.dataset.confirm){trackerRecords=trackerRecords.filter(r=>r.id!==Number(b.dataset.confirm));trackerDeleting=null;}
 else if(b.hasAttribute('data-cancel-delete'))trackerDeleting=null;
 renderTracker();
});
[trackerSearch,trackerFilter,trackerSort].forEach(x=>x.addEventListener(x===trackerSearch?'input':'change',renderTracker));
trackerFind('#tracker-reset').addEventListener('click',()=>{trackerRecords=trackerSample();trackerNext=6;trackerDeleting=null;closeTrackerEditor();trackerSearch.value='';trackerFilter.value='all';trackerSort.value='asc';renderTracker()});
trackerFind('#tracker-close').addEventListener('click',()=>trackerDialog.close());
trackerDialog.addEventListener('click',e=>{if(e.target===trackerDialog)trackerDialog.close()});
