import React, { useState, useEffect } from 'react';

const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRNGfvvaehAdDXwnrlTc_WcvB_JMMbw7nJSxNmWSOnbLFXKap0vWZuyAvN05IHLnC1sHiUxsKaVFDGv/pub?gid=0&single=true&output=csv';

function parseCSV(text) {
  const lines = text.trim().split('\n').slice(1);
  return lines.map((line) => {
    const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((s) => s.replace(/^"|"$/g, '').trim());
    return {
      id: cols,
      name: cols,
      price: Number(cols) || 0,
      desc: cols || '',
      available: cols === '1'
    };
  }).filter((item) => item.name && item.available);
}

export default function App() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState({});
  const [name, setName] = useState(() => localStorage.getItem('user_name') || '');
  const [phone, setPhone] = useState(() => localStorage.getItem('user_phone') || '');
  const [address, setAddress] = useState(() => localStorage.getItem('user_address') || '');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetch(GOOGLE_SHEET_CSV_URL)
      .then((res) => res.text())
      .then((csvText) => {
        setMenu(parseCSV(csvText));
        setLoading(false);
      })
      .catch(() => setLoading(false));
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

  const handleOrder = async (e) => {
    e.preventDefault();
    if (totalSum === 0) return;

    localStorage.setItem('user_name', name);
    localStorage.setItem('user_phone', phone);
    localStorage.setItem('user_address', address);

    const itemsList = menu
      .filter((i) => cart[i.id])
      .map((i) => `• ${i.name} x${cart[i.id]} = ${i.price * cart[i.id]} ₽`)
      .join('\n');

    const text = `🍔 Новый заказ из приложения!\n\n${itemsList}\n\n💰 Итого: ${totalSum} ₽ (Оплата при получении)\n👤 Имя: ${name}\n📞 Телефон: ${phone}\n📍 Адрес: ${address}`;

    setStatus('Отправка заказа...');
    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (!res.ok) throw new Error();
      setCart({});
      setStatus('✅ Заказ отправлен! Ожидайте звонка или сообщения.');
    } catch {
      setStatus('❌ Ошибка при отправке. Попробуйте еще раз.');
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>🍔 Меню доставки</h2>

      {loading && <div style={{ textAlign: 'center', padding: 20 }}>Загрузка актуального меню...</div>}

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
                <button onClick={() => removeFromCart(item.id)} style={btnStyle}>-</button>
                <b>{cart[item.id]}</b>
                <button onClick={() => addToCart(item.id)} style={btnStyle}>+</button>
              </div>
            ) : (
              <button onClick={() => addToCart(item.id)} style={btnStyle}>+ В корзину</button>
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
            Заказать без предоплаты
          </button>
        </form>
      )}

      {status && <div style={{ marginTop: 16, padding: 12, background: '#e8f5e9', borderRadius: 8, textAlign: 'center' }}>{status}</div>}
    </div>
  );
}

const btnStyle = { background: '#ff5722', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 'bold', cursor: 'pointer' };
const inputStyle = { width: '100%', padding: 10, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd', boxSizing: 'border-box' };
