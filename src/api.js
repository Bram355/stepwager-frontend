const API_URL = 'https://stepwager-backend.onrender.com';

export const api = {
  async register(phone, name) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, name })
    });
    return response.json();
  },

  async login(phone) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    return response.json();
  },

  async createGroup(name, token) {
    const response = await fetch(`${API_URL}/api/groups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name })
    });
    return response.json();
  },

  async getGroup(groupId, token) {
    const response = await fetch(`${API_URL}/api/groups/${groupId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.json();
  },

  async startWalk(groupId, token) {
    const response = await fetch(`${API_URL}/api/walks/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ groupId })
    });
    return response.json();
  },

  async updateWalk(walkId, distance, speed, token) {
    const response = await fetch(`${API_URL}/api/walks/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ walkId, distance, speed })
    });
    return response.json();
  },

  async deposit(amount, groupId, token) {
    const response = await fetch(`${API_URL}/api/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ amount, groupId })
    });
    return response.json();
  },

  async reckoning(groupId, token) {
    const response = await fetch(`${API_URL}/api/reckoning/${groupId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.json();
  }
};
