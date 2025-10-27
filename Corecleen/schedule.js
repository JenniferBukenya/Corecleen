// Storage keys & helpers
const STORAGE = {
  loans: 'corecleen_loans_v1',
  schedule: 'corecleen_schedule_v1'
};

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateSched');
  const clearBtn = document.getElementById('clearSched');
  const scheduleBody = document.getElementById('scheduleBody');

  function generateLoanId(){ return 'L' + Math.floor(Math.random()*900000 + 100000); }
  function round(x){ return Math.round((x+Number.EPSILON)*100)/100; }
  function addMonths(dateStr, plus){
    const d = dateStr ? new Date(dateStr) : new Date();
    const newD = new Date(d.getFullYear(), d.getMonth()+plus, d.getDate());
    return newD.toISOString().slice(0,10);
  }

  // amortization / schedule generator (standard EMI)
  function calculateSchedule(principal, annualRate, months, startDate){
    principal = Number(principal);
    const r = Number(annualRate)/100/12; // monthly rate
    const n = Number(months);
    let schedule = [];
    if(n<=0 || !principal){ return schedule; }
    if(r===0){
      const p = principal / n;
      for(let i=1;i<=n;i++){
        const dueDate = addMonths(startDate, i);
        schedule.push({ installment: i, dueDate, principalDue: round(p), interestDue: 0, total: round(p), paid:false });
      }
      return schedule;
    }
    const emi = principal * r * Math.pow(1+r,n) / (Math.pow(1+r,n)-1);
    let bal = principal;
    for(let i=1;i<=n;i++){
      const interest = bal * r;
      const principalPay = emi - interest;
      bal -= principalPay;
      const dueDate = addMonths(startDate, i);
      schedule.push({ installment: i, dueDate, principalDue: round(principalPay), interestDue: round(interest), total: round(principalPay+interest), paid:false });
    }
    return schedule;
  }

  // render rows and attach paid toggles
  function renderSchedule(rows, loanId){
    if(!scheduleBody) return;
    if(!rows || rows.length===0){
      scheduleBody.innerHTML = '<tr><td colspan="6" class="p-4 text-slate-500">No schedule available.</td></tr>';
      return;
    }
    scheduleBody.innerHTML = rows.map(r => `
      <tr class="border-t">
        <td class="p-2">${r.installment}</td>
        <td class="p-2">${r.dueDate}</td>
        <td class="p-2 text-right">UGX ${Number(r.principalDue).toLocaleString()}</td>
        <td class="p-2 text-right">UGX ${Number(r.interestDue).toLocaleString()}</td>
        <td class="p-2 text-right">UGX ${Number(r.total).toLocaleString()}</td>
        <td class="p-2 text-center"><input data-loan="${loanId}" data-i="${r.installment}" class="paychk" type="checkbox" ${r.paid ? 'checked' : ''}></td>
      </tr>
    `).join('');

    document.querySelectorAll('.paychk').forEach(cb=> cb.addEventListener('change', function(){
      const loanId = this.dataset.loan;
      const inst = Number(this.dataset.i);
      const all = JSON.parse(localStorage.getItem(STORAGE.schedule) || '[]');
      const entry = all.find(x=> x.loanId===loanId);
      if(entry){
        const row = entry.rows.find(r => r.installment===inst);
        if(row) row.paid = this.checked;
        localStorage.setItem(STORAGE.schedule, JSON.stringify(all));
      }
    }));
  }

  // persist loan + schedule, then render
  if(generateBtn){
    generateBtn.addEventListener('click', ()=>{
      const p = document.getElementById('loanPrincipal').value;
      const r = document.getElementById('loanRate').value;
      const m = document.getElementById('loanMonths').value;
      const s = document.getElementById('loanStart').value || new Date().toISOString().slice(0,10);
      if(!p || !r || !m){ return alert('Please fill principal, rate and months'); }

      const loanId = generateLoanId();
      const loan = { id: loanId, principal: Number(p), rate: Number(r), months: Number(m), start: s };
      const loans = JSON.parse(localStorage.getItem(STORAGE.loans) || '[]'); loans.unshift(loan); localStorage.setItem(STORAGE.loans, JSON.stringify(loans));

      const schedule = calculateSchedule(p,r,m,s).map(row => ({ ...row, loanId }));
      const allSched = JSON.parse(localStorage.getItem(STORAGE.schedule) || '[]');
      allSched.unshift({ loanId, generatedAt: new Date().toISOString(), rows: schedule });
      localStorage.setItem(STORAGE.schedule, JSON.stringify(allSched));

      renderSchedule(schedule, loanId);
      alert('Schedule generated and saved.');
    });
  }

  // clear saved schedules & loans
  if(clearBtn){
    clearBtn.addEventListener('click', ()=>{
      if(!confirm('Clear saved loans and schedules from this browser?')) return;
      localStorage.removeItem(STORAGE.loans);
      localStorage.removeItem(STORAGE.schedule);
      scheduleBody.innerHTML = '<tr><td colspan="6" class="p-4 text-slate-500">No schedule available.</td></tr>';
      alert('Cleared.');
    });
  }

  // on load: show most recent schedule if exists
  (function loadMostRecent(){
    const allSched = JSON.parse(localStorage.getItem(STORAGE.schedule) || '[]');
    if(allSched && allSched.length>0){
      const rows = allSched[0].rows || [];
      renderSchedule(rows, allSched[0].loanId);
    }
  })();

  // small UX: sign out stub
  const logoutBtn = document.getElementById('logoutBtn');
  if(logoutBtn) logoutBtn.addEventListener('click', ()=> alert('Signing out... (prototype)'));
});