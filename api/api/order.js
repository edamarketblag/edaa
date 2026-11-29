export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text } = req.body;
  const VK_TOKEN = process.env.VK_GROUP_TOKEN;
  const ADMIN_ID = process.env.VK_ADMIN_ID;

  try {
    const params = new URLSearchParams({
      user_id: ADMIN_ID,
      random_id: Math.floor(Math.random() * 1000000000).toString(),
      message: text,
      access_token: VK_TOKEN,
      v: '5.199'
    });

    const response = await fetch('https://vk.com', {
      method: 'POST',
      body: params
    });
    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.error_msg });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Ошибка соединения с ВК' });
  }
}
