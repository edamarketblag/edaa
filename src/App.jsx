import React, { useState, useEffect } from 'react';

const DEFAULT_MENU = [
  { id: '1', name: 'Бургер Классический', price: 350, desc: 'Говядина, сыр чеддер, овощи' },
  { id: '2', name: 'Пицца Пепперони 30 см', price: 590, desc: 'Колбаски пепперони, моцарелла' },
  { id: '3', name: 'Вок с курицей', price: 420, desc: 'Лапша удон, соус терияки' },
  { id: '4', name: 'Картофель фри', price: 180, desc: 'Хрустящий картофель с солью' }
];

function parseCSV(text) {
  const lines = text.trim().split('\n').slice(1);
  return lines.map((line) => {
    const sep = line.includes(';') ? ';' : ',';
    const cols = line.split(sep).map((s) => s.replace(/^"|"$/g, '').trim());
    return {
      id: cols.at(0),
      name: cols.at(1),
      price: Number(cols.at(2)) || 0,
      desc: cols.at(3) || '',
      available: cols.at(4) === '1'
    };
  }).filter((item) => item.name && item.available);
}

export default function App() {
  const [menu, setMenu] = useState(DEFAULT_MENU);
  const [cart, setCart] = useState({});
  const [name, setName] = useState(() => localStorage.getItem('user_name') || '');
  const [phone, setPhone] = useState(() => localStorage.getItem('user_phone') || '');
  const [address, setAddress] = useState(() => localStorage.getItem('user_address') || '');
  const [orderText, setOrderText] = useState('');

  useEffect(() => {
    fetch('/menu.csv?t=' + Date.now())
      .then((res) => (res.ok ? res.text() : ''))
      .then((csvText) => {
        if (csvText.includes(';') || csvText.includes(',')) {
          const parsed = parseCSV(csvText);
          if (parsed.length > 0) setMenu(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const addToCart = (id) => setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const removeFromCart = (id) => {
    setCart((prev) => {
      const next = { ...prev };
      if (next[id] > 1) next[id] -= 1;
      else delete next[id];
      return next;
    });
  };

  const totalSum = menu.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);

  const handleOrder = (e) => {
    e.preventDefault();
    if (totalSum === 0) return;

    localStorage.setItem('user_name', name);
    localStorage.setItem('user_phone', phone);
    localStorage.setItem('user_address', address);

    const itemsList = menu
      .filter((i) => cart[i.id])
      .map((i) => '• ' + i.name + ' x' + cart[i.id] + ' = ' + (i.price * cart[i.id]) + ' ₽')
      .join('\n');

    const text = '🍔 Новый заказ!\n\n' + itemsList + '\n\n💰 Итого: ' + totalSum + ' ₽ (Оплата при получении)\n👤 Имя: ' + name + '\n📞 Телефон: ' + phone + '\n📍 Адрес: ' + address;

    setOrderText(text);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>🍔 Меню доставки</h2>

      {menu.map((item) => (
        <div key={item.id} style={{ background: '#fff', padding: 14, borderRadius: 12, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ paddingRight: 10 }}>
            <div style={{ fontWeight: 'bold' }}>{item.name}</div>
            {item.desc && <div style={{ fontSize: 13, color: '#666', margin: '4px 0' }}>{item.desc}</div>}
            <div style={{ fontWeight: 'bold', color: '#ff5722' }}>{item.price} ₽</div>
          </div>
          <div>
            {cart[item.id] ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button type="button" onClick={() => removeFromCart(item.id)} style={btnStyle}>-</button>
                <b>{cart[item.id]}</b>
                <button type="button" onClick={() => addToCart(item.id)} style={btnStyle}>+</button>
              </div>
            ) : (
              <button type="button" onClick={() => addToCart(item.id)} style={btnStyle}>+ В корзину</button>
            )}
          </div>
        </div>
      ))}

      {totalSum > 0 && (
        <form onSubmit={handleOrder} style={{ background: '#fff', padding: 16, borderRadius: 12, marginTop: 20 }}>
          <h3 style={{ marginTop: 0 }}>Оформление ({totalSum} ₽)</h3>
          <input required placeholder="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          <input required type="tel" placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
          <input required placeholder="Адрес доставки" value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} />
          <div style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>Оплата наличными или переводом при получении</div>
          <button type="submit" style={{ ...btnStyle, width: '100%', padding: 14, fontSize: 16 }}>
            Сформировать заказ для ВК
          </button>

          {orderText && (
            <div style={{ marginTop: 14, padding: 12, background: '#f0f7ff', borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: '#0055cc', marginBottom: 8 }}>
                ✅ Заказ скопирован! Нажмите кнопку ниже и вставьте текст в сообщение группы:
              </div>
              <a href="https://vk.ru" target="_blank" rel="noreferrer" style={{ display: 'block', padding: 12, background: '#0077ff', color: '#fff', textAlign: 'center', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>
                Перейти в чат ВКонтакте →
              </a>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

const btnStyle = { background: '#ff5722', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 'bold', cursor: 'pointer' };
const inputStyle = { width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' };
