const saturdayNote = document.querySelector('#saturday-note');
try { if(sessionStorage.getItem('ctSaturdayDismissed')==='1') saturdayNote.hidden=true; } catch(e) {}
document.querySelector('#close-note').addEventListener('click',()=>{saturdayNote.hidden=true;try{sessionStorage.setItem('ctSaturdayDismissed','1')}catch(e){}});
