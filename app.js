// 1. Find the parts of the page
const form = document.getElementById('entryForm');
const nameInput = document.getElementById('nameInput');
const amountInput = document.getElementById('amountInput');
const typeInput = document.getElementById('typeInput');
const categoryInput = document.getElementById('categoryInput');
const list = document.getElementById('entryList');

// 2. Load saved records, or start with an empty list
let entries = JSON.parse(localStorage.getItem('entries')) ?? [];

// 3. Draw the list and add up the money
const monthInput = document.getElementById('monthInput');
monthInput.value = new Date().toLocaleDateString("en-CA").slice(0, 7);
monthInput.addEventListener("change", show);

function inMonth(entry) {
    const chosen = monthInput.value;
    if (chosen === '') {
        return true;
    }
    const wanted = chosen.slice(5) + '/' + chosen.slice(0, 4);
    return (entry.date ?? '').slice(3) === wanted;
}

function show() {
    list.innerHTML = '';
    let income = 0;
    let spent = 0;

    entries.forEach(function(entry, index) {
        if (!inMonth(entry)) return;
        if (entry.type === 'income') {
            income = income + entry.amount;
        } else {
            spent = spent + entry.amount;
        }

        const item = document.createElement('li');
        item.className = entry.type;
        item.textContent = (entry.date ?? '') + "  " + (entry.category ?? '') + " - " + entry.name + ": Ksh " + entry.amount;

        const button = document.createElement('button');
        button.textContent = 'Delete';
        button.addEventListener('click', function() {
            entries.splice(index, 1);
            show();
        });

        item.appendChild(button);
        list.appendChild(item);
    });

    document.getElementById('income').textContent = income;
    document.getElementById('spent').textContent = spent;
    document.getElementById('balance').textContent = income - spent;
    const box = document.querySelector('h2');
    if (income - spent < 0) {
        box.style.color = 'red';
    } else {
        box.style.color = 'black';
    }
    const totals = {};
    entries.forEach(function(entry) {
        if (!inMonth(entry)) return;
        if (entry.type === 'expense') {
            const name = entry.category ?? 'Other';
            totals[name] = (totals[name] ?? 0) + entry.amount;
        }
    }); 

    let text = '';
    for (const name in totals) {
        text = text + name + ': Ksh ' + totals[name] + '.';
    }
    document.getElementById('totals').textContent = text;
    const budget = Number(document.getElementById('budgetInput').value);
    let message = '';
    if (budget > 0) {
        message = 'Left to spend: Ksh ' + (budget - spent);
    }
    document.getElementById('budgetText').textContent = message;
    const bar = document.getElementById('budgetBar');
    let percent = 0;
    if (budget > 0) {
        percent = Math.min((spent / budget) * 100, 100);
    }
    bar.style.width = percent + '%';
    bar.style.backgroundColor = spent > budget ? 'red' : 'rgb(3, 207, 3)';
    localStorage.setItem('entries', JSON.stringify(entries));
}

// 4. When Add is clicked, save the new record
form.addEventListener('submit', function(event) {
    event.preventDefault();
    entries.push({
        name: nameInput.value,
        amount: Number(amountInput.value),
        type: typeInput.value,
        date: new Date().toLocaleDateString("en-GB"),
        category: categoryInput.value
    });
    form.reset();
    show();
});

const budgetInput = document.getElementById('budgetInput');
budgetInput.value = localStorage.getItem('budget') ?? '';
budgetInput.addEventListener('input', function() {
    localStorage.setItem('budget', budgetInput.value);
});
show();

const themeButton = document.getElementById('themeButton');
themeButton.addEventListener('click', function() {
    document.body.classList.toggle('dark');
    if (document.body.classList.contains('dark')) {
        themeButton.textContent = '☀️ Light mode';
    } else {
        themeButton.textContent = '🌙 Dark mode';
    }
});