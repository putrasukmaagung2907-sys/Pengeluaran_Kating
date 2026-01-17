document.addEventListener('DOMContentLoaded', () => {
    // Load data saat halaman dibuka
    loadData();
});

// === FUNGSI MANAJEMEN MENU ===

function addMenu(name = '', price = '') {
    const div = document.createElement('div');
    div.className = 'menu-item';
    div.innerHTML = `
        <input type="text" class="menu-name" placeholder="Nama Menu" value="${name}" oninput="updateDropdowns()">
        <input type="number" class="menu-price" placeholder="Harga" value="${price}" oninput="calculateAll()">
        <button class="btn-delete" onclick="removeElement(this)">x</button>
    `;
    document.getElementById('menu-list').appendChild(div);
    updateDropdowns();
}

// === FUNGSI MANAJEMEN PESERTA ===

function addParticipant(name = '', payee = 'Agung', ordersData = []) {
    const div = document.createElement('div');
    div.className = 'participant-card';
    
    div.innerHTML = `
        <div class="participant-header">
            <input type="text" class="participant-name" placeholder="Nama Orang" value="${name}" oninput="saveData()">
            <div class="payee-wrapper">
                <span class="payee-label">Tujuan:</span>
                <input type="text" class="participant-payee" placeholder="Bayar ke..." value="${payee}" oninput="calculateAll()">
            </div>
            <button class="btn-delete" onclick="removeElement(this)" style="margin-left:5px">x</button>
        </div>
        
        <div class="participant-orders"></div>
        <button class="btn-add-item" onclick="addOrderToParticipant(this)">+ Tambah Item</button>
        
        <div class="participant-footer">
            <span class="p-result-text">Total Bayar = 0k => (${payee})</span>
        </div>
    `;
    const container = document.getElementById('participants-list');
    container.appendChild(div);
    
    // Restore Pesanan jika ada data lama
    if (ordersData.length > 0) {
        ordersData.forEach(order => {
            addOrderToParticipant(div.querySelector('.btn-add-item'), order.item, order.qty);
        });
    } else {
        addOrderToParticipant(div.querySelector('.btn-add-item'));
    }
}

function addOrderToParticipant(btnElement, selectedItem = '', qtyValue = 1) {
    const ordersContainer = btnElement.previousElementSibling;
    const div = document.createElement('div');
    div.className = 'order-row';
    
    const options = generateMenuOptions();

    div.innerHTML = `
        <select class="order-select" onchange="calculateAll()">
            ${options}
        </select>
        <input type="number" class="order-qty" value="${qtyValue}" min="1" placeholder="Qty" oninput="calculateAll()">
        <span class="order-total">0k</span>
        <button class="btn-delete" onclick="removeElement(this)">x</button>
    `;
    ordersContainer.appendChild(div);
    
    if(selectedItem) {
        div.querySelector('.order-select').value = selectedItem;
    }

    calculateAll();
}

// === LOGIKA UTAMA ===

function generateMenuOptions() {
    let options = `<option value="">-- Pilih --</option>`;
    const menuNames = document.querySelectorAll('.menu-name');
    menuNames.forEach(input => {
        if(input.value) {
            options += `<option value="${input.value}">${input.value}</option>`;
        }
    });
    return options;
}

function updateDropdowns() {
    const allSelects = document.querySelectorAll('.order-select');
    const currentValues = Array.from(allSelects).map(s => s.value);
    const newOptions = generateMenuOptions();
    
    allSelects.forEach((select, index) => {
        select.innerHTML = newOptions;
        select.value = currentValues[index];
    });
    calculateAll();
}

function calculateAll() {
    // 1. Map Harga Menu
    const menuMap = {};
    const names = document.querySelectorAll('.menu-name');
    const prices = document.querySelectorAll('.menu-price');
    names.forEach((nameInput, i) => {
        const price = parseFloat(prices[i].value) || 0;
        menuMap[nameInput.value] = price;
    });

    // 2. Hitung Per Orang
    let grandTotal = 0;
    const participants = document.querySelectorAll('.participant-card');

    participants.forEach(card => {
        let personTotal = 0;
        const orders = card.querySelectorAll('.order-row');

        orders.forEach(row => {
            const select = row.querySelector('.order-select');
            const itemName = select.value;
            const qty = parseFloat(row.querySelector('.order-qty').value) || 0;
            const price = menuMap[itemName] || 0;
            const total = price * qty;

            row.querySelector('.order-total').innerText = formatRupiah(total);
            personTotal += total;
        });

        const payeeName = card.querySelector('.participant-payee').value || '...';
        card.querySelector('.p-result-text').innerText = 
            `Total bayar = ${formatRupiah(personTotal)} => (${payeeName})`;

        grandTotal += personTotal;
    });

    document.getElementById('grand-total').innerText = formatRupiah(grandTotal);

    // Auto-Save setiap ada perubahan perhitungan
    saveData(); 
}

// === FITUR SIMPAN DATA (LOCAL STORAGE) ===

function saveData() {
    const data = {
        title: document.getElementById('event-title').value,
        date: document.getElementById('event-date').value,
        notes: document.getElementById('event-notes').value, // Simpan Catatan
        bankInfo: document.getElementById('bank-info').value,
        menus: [],
        participants: []
    };

    // Simpan Menu
    const menuNames = document.querySelectorAll('.menu-name');
    const menuPrices = document.querySelectorAll('.menu-price');
    menuNames.forEach((name, i) => {
        data.menus.push({
            name: name.value,
            price: menuPrices[i].value
        });
    });

    // Simpan Peserta
    const pCards = document.querySelectorAll('.participant-card');
    pCards.forEach(card => {
        const pData = {
            name: card.querySelector('.participant-name').value,
            payee: card.querySelector('.participant-payee').value,
            orders: []
        };
        const orders = card.querySelectorAll('.order-row');
        orders.forEach(row => {
            pData.orders.push({
                item: row.querySelector('.order-select').value,
                qty: row.querySelector('.order-qty').value
            });
        });
        data.participants.push(pData);
    });

    localStorage.setItem('splitBillApp_vFinal', JSON.stringify(data));
}

function loadData() {
    const raw = localStorage.getItem('splitBillApp_vFinal');
    
    if (!raw) {
        // Data Default
        addMenu('Nasi', 5000);
        addMenu('Paha Atas', 12500);
        addParticipant('Paskal', 'Agung');
        return;
    }

    const data = JSON.parse(raw);

    // Restore Inputs
    if(data.title) document.getElementById('event-title').value = data.title;
    if(data.date) document.getElementById('event-date').value = data.date;
    if(data.notes) document.getElementById('event-notes').value = data.notes;
    if(data.bankInfo) document.getElementById('bank-info').value = data.bankInfo;

    // Restore Menu
    const menuList = document.getElementById('menu-list');
    menuList.innerHTML = ''; 
    if (data.menus && data.menus.length > 0) {
        data.menus.forEach(m => addMenu(m.name, m.price));
    } else {
        addMenu('', '');
    }

    // Restore Peserta
    const pList = document.getElementById('participants-list');
    pList.innerHTML = '';
    if (data.participants && data.participants.length > 0) {
        data.participants.forEach(p => {
            addParticipant(p.name, p.payee, p.orders);
        });
    } else {
        addParticipant('', 'Agung');
    }

    setTimeout(calculateAll, 100); 
}

// === FITUR COPY KE WHATSAPP ===

function copyReport() {
    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;
    
    let report = `*${title.toUpperCase()}*\n`;
    if(date) report += `Tanggal: ${date}\n`;
    report += `------------------\n`;

    // Harga Menu
    report += `*Detail Harga:*\n`;
    const names = document.querySelectorAll('.menu-name');
    const prices = document.querySelectorAll('.menu-price');
    names.forEach((n, i) => {
        if(n.value) {
            report += `${i+1}. ${n.value} (${formatRupiah(prices[i].value)}/org)\n`;
        }
    });

    report += `\n*Detail Bayar:*\n`;

    // Peserta
    const participants = document.querySelectorAll('.participant-card');
    participants.forEach((card, i) => {
        const name = card.querySelector('.participant-name').value;
        const footerText = card.querySelector('.p-result-text').innerText;
        
        report += `${i+1}. ${name}\n`;
        const orders = card.querySelectorAll('.order-row');
        orders.forEach(row => {
            const item = row.querySelector('.order-select').value;
            const qty = row.querySelector('.order-qty').value;
            const totalStr = row.querySelector('.order-total').innerText;
            if(item) {
                report += `- ${item} [${qty}] = (${totalStr})\n`;
            }
        });
        report += `${footerText}\n\n`;
    });

    const grandTotal = document.getElementById('grand-total').innerText;
    const bankInfo = document.getElementById('bank-info').value;

    report += `*Detail Total: ${grandTotal}*\n`;
    report += `------------------\n`;
    report += `${bankInfo}`;

    navigator.clipboard.writeText(report).then(() => {
        alert("Laporan berhasil disalin! Buka WhatsApp dan Paste.");
    }).catch(err => {
        alert("Gagal menyalin.");
    });
}

// === UTILITIES ===

function removeElement(btn) {
    const parent = btn.closest('.order-row') || btn.closest('.participant-card') || btn.closest('.menu-item');
    if(parent) {
        parent.remove();
        updateDropdowns(); 
        calculateAll();
    }
}

function formatRupiah(angka) {
    angka = parseFloat(angka);
    if (isNaN(angka)) return '0';
    if (angka >= 1000) {
        let ribuan = angka / 1000;
        return ribuan + "k";
    }
    return angka;
}