import { useState, useEffect } from 'react'
import { api } from './api'
import './App.css'

function App() {
  const [screen, setScreen] = useState('onboarding')
  const [phone, setPhone] = useState('0712345678')
  const [name, setName] = useState('')
  const [token, setToken] = useState(null)
  const [userId, setUserId] = useState(null)
  const [group, setGroup] = useState(null)
  const [walk, setWalk] = useState(null)
  const [walkProgress, setWalkProgress] = useState(0)
  const [isWalking, setIsWalking] = useState(false)
  const [countdown, setCountdown] = useState(7200)
  const [members, setMembers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [cheatAlert, setCheatAlert] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => prev > 0 ? prev - 1 : 0)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    return `${h}h ${String(m).padStart(2, '0')}m`
  }

  const handleRegister = async () => {
    setIsLoading(true)
    try {
      const result = await api.register(phone, name || 'User')
      if (result.error) {
        alert(result.error)
      } else {
        setToken(result.token)
        setUserId(result.user.id)
        setScreen('dashboard')
      }
    } catch (err) {
      alert('Registration failed: ' + err.message)
    }
    setIsLoading(false)
  }

  const handleLogin = async () => {
    setIsLoading(true)
    try {
      const result = await api.login(phone)
      if (result.error) {
        alert(result.error)
      } else {
        setToken(result.token)
        setUserId(result.user.id)
        setScreen('dashboard')
      }
    } catch (err) {
      alert('Login failed: ' + err.message)
    }
    setIsLoading(false)
  }

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert('Please enter a group name')
      return
    }
    setIsLoading(true)
    try {
      const result = await api.createGroup(groupName, token)
      if (result.error) {
        alert(result.error)
      } else {
        setGroup(result)
        setMembers([
          { name: name || 'You', initial: (name || 'U')[0].toUpperCase(), status: 'walking' }
        ])
      }
    } catch (err) {
      alert('Failed to create group: ' + err.message)
    }
    setIsLoading(false)
  }

  const startWalking = async () => {
    if (isWalking || !group) return

    if (Math.random() < 0.1) {
      setCheatAlert(true)
      setTimeout(() => setCheatAlert(false), 3000)
      return
    }

    setIsWalking(true)
    
    try {
      const walkResult = await api.startWalk(group.id, token)
      if (walkResult.error) {
        alert(walkResult.error)
        setIsWalking(false)
        return
      }
      setWalk(walkResult)

      let progress = 0
      const interval = setInterval(async () => {
        progress += 0.01
        const speed = 5 + Math.random() * 3
        const currentDistance = Math.min(progress, 1.0)
        setWalkProgress(currentDistance)

        try {
          await api.updateWalk(walkResult.id, currentDistance, speed, token)
        } catch (err) {
          console.error('Update failed:', err)
        }

        if (progress >= 1.0) {
          clearInterval(interval)
          setIsWalking(false)
          
          const updatedWalk = await api.updateWalk(walkResult.id, 1.0, speed, token)
          setWalk(updatedWalk)
          
          setMembers(prev => prev.map((m, i) => 
            i === 0 ? { ...m, status: 'done' } : m
          ))
        }
      }, 100)
    } catch (err) {
      alert('Failed to start walk: ' + err.message)
      setIsWalking(false)
    }
  }

  const handleDeposit = async () => {
    setIsLoading(true)
    try {
      const result = await api.deposit(110, group?.id, token)
      if (result.error) {
        alert(result.error)
      } else {
        alert('✅ Deposit successful! Ksh 110 added.')
        setShowModal(false)
      }
    } catch (err) {
      alert('Deposit failed: ' + err.message)
    }
    setIsLoading(false)
  }

  const handleReckoning = async () => {
    if (!group) return
    setIsLoading(true)
    try {
      const result = await api.reckoning(group.id, token)
      if (result.error) {
        alert(result.error)
      } else {
        alert(`🏆 Reckoning complete!\nWinners: ${result.winners}\nLosers: ${result.losers}\nWinner share: Ksh ${result.winnerShare}`)
        setScreen('results')
      }
    } catch (err) {
      alert('Reckoning failed: ' + err.message)
    }
    setIsLoading(false)
  }

  const renderOnboarding = () => (
    <div className="screen">
      <div className="logo-section">
        <div className="emoji-big">👟</div>
        <h1>StepWager</h1>
        <p className="subtitle">Walk. Compete. Earn.</p>
      </div>

      <div className="input-group">
        <label>📱 Phone number</label>
        <input
          type="tel"
          className="input-field"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0712345678"
        />
      </div>

      <div className="input-group">
        <label>👤 Name</label>
        <input
          type="text"
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
        />
      </div>

      <button className="btn btn-orange" onClick={handleRegister} disabled={isLoading}>
        {isLoading ? '⏳ Registering...' : '📱 Register / Login'}
      </button>

      <button className="btn btn-outline" onClick={handleLogin} disabled={isLoading}>
        Login with phone
      </button>

      <p className="tiny-text">💡 100 goes to pot · 10 fee</p>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-emoji">📱</div>
            <h3>STK Push sent</h3>
            <p>to <strong>{phone}</strong><br />Enter PIN to confirm</p>
            <button className="btn btn-green" onClick={handleDeposit}>
              ✅ Simulate Payment
            </button>
            <button className="btn btn-outline" onClick={() => setShowModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )

  const renderDashboard = () => (
    <div className="screen">
      <div className="header">
        <div>
          <h2>👟 {group?.name || 'No Group'}</h2>
          <span className="chip">Pot: Ksh {group?.pot || 0}</span>
        </div>
        <div className="countdown">⏳ {formatTime(countdown)}</div>
      </div>

      <div className="circle-wrap">
        <div className="circle-container">
          <svg viewBox="0 0 120 120" className="circle-svg">
            <circle cx="60" cy="60" r="54" className="circle-bg" />
            <circle
              cx="60"
              cy="60"
              r="54"
              className="circle-progress"
              style={{
                strokeDashoffset: 339.292 * (1 - Math.min(walkProgress, 1))
              }}
            />
          </svg>
          <div className="circle-text">
            <span className="distance">{Math.min(walkProgress, 1).toFixed(2)}</span>
            <span className="unit">km / 1 km</span>
          </div>
        </div>
      </div>

      {cheatAlert && (
        <div className="cheat-alert">🚨 Suspicious speed detected! Slow down!</div>
      )}

      <div className="member-grid">
        {members.map((m, i) => (
          <div key={i} className="member-card">
            <div className="avatar">{m.initial}</div>
            <div className="member-name">{m.name}</div>
            <div className={`status-badge ${m.status}`}>
              {m.status === 'done' && '✅'}
              {m.status === 'pending' && '❌'}
              {m.status === 'walking' && '🏃'}
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn btn-orange walk-btn"
        onClick={startWalking}
        disabled={isWalking}
      >
        {isWalking ? '🏃 Walking...' : '🏃 START WALKING'}
      </button>

      <button className="btn btn-outline" onClick={handleReckoning}>
        ⚔️ Run Reckoning (Midnight Simulation)
      </button>

      <div className="tab-bar">
        <button className="tab-btn active" onClick={() => setScreen('dashboard')}>🏠 Home</button>
        <button className="tab-btn" onClick={() => setScreen('results')}>⚔️ Reckoning</button>
        <button className="tab-btn" onClick={() => setScreen('history')}>🏆 History</button>
      </div>
    </div>
  )

  const renderResults = () => (
    <div className="screen">
      <h2>⚔️ Reckoning</h2>
      <div className="result-card">
        <div className="result-emoji">😤</div>
        <h3 className="text-red">2 members lost today!</h3>
        <p className="loser-names">❌ Kevin, Grace</p>
        <p className="winner-split">Ksh 200 split among 4 winners → Ksh 50 each!</p>
        <button className="btn btn-green" onClick={() => alert('💸 Ksh 50 sent to M-Pesa!')}>
          💸 Withdraw to M-Pesa
        </button>
      </div>
      <div className="tab-bar">
        <button className="tab-btn" onClick={() => setScreen('dashboard')}>🏠 Home</button>
        <button className="tab-btn active" onClick={() => setScreen('results')}>⚔️ Reckoning</button>
        <button className="tab-btn" onClick={() => setScreen('history')}>🏆 History</button>
      </div>
    </div>
  )

  const renderHistory = () => (
    <div className="screen">
      <div className="earnings-card">
        <span className="label">Total won this week</span>
        <div className="amount">Ksh 350</div>
      </div>
      <div className="history-list">
        <div className="history-item">
          <span>📅 Mon, Aug 11</span>
          <span className="text-green">+ Ksh 50</span>
        </div>
        <div className="history-item">
          <span>📅 Sun, Aug 10</span>
          <span className="text-green">+ Ksh 100</span>
        </div>
        <div className="history-item">
          <span>📅 Sat, Aug 9</span>
          <span className="text-red">- Ksh 0</span>
        </div>
        <div className="history-item">
          <span>📅 Fri, Aug 8</span>
          <span className="text-green">+ Ksh 200</span>
        </div>
      </div>
      <div className="tab-bar">
        <button className="tab-btn" onClick={() => setScreen('dashboard')}>🏠 Home</button>
        <button className="tab-btn" onClick={() => setScreen('results')}>⚔️ Reckoning</button>
        <button className="tab-btn active" onClick={() => setScreen('history')}>🏆 History</button>
      </div>
    </div>
  )

  return (
    <div className="app">
      {screen === 'onboarding' && renderOnboarding()}
      {screen === 'dashboard' && renderDashboard()}
      {screen === 'results' && renderResults()}
      {screen === 'history' && renderHistory()}
    </div>
  )
}

export default App
