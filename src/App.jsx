
import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';

function App() {
  const [runs, setRuns] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [socket, setSocket] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [balls, setBalls] = useState([]);

  const [prediction, setPrediction] = useState(8);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { username: 'Krikbuzz', text: 'Welcome to Krikbuzz Live!' },
    { username: 'Fan', text: 'India is playing well!' }
  ]);

  const [username, setUsername] = useState('Fan');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  // Load saved ball history
  useEffect(() => {
    async function loadBalls() {
      try {
        const response = await fetch(
          'https://krikbuzz-backend-jte1.onrender.com/api/balls'
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setBalls(data.balls);
        }
      } catch (error) {
        console.error('Ball history error:', error);
      }
    }

    loadBalls();
  }, []);
  // 1. Load initial score from backend
  useEffect(() => {
    async function loadScore() {
      try {
        const response = await fetch(
          'https://krikbuzz-backend-jte1.onrender.com/api/score'
        );

        if (!response.ok) {
          throw new Error('Score fetch failed');
        }

        const data = await response.json();

        setScoreData(data);

        const [newRuns, newWickets] = data.score.split('/').map(Number);
        setRuns(newRuns);
        setWickets(newWickets);

        console.log('Initial score loaded:', data.score);

      } catch (error) {
        console.error('Initial score loading error:', error);
      }
    }

    loadScore();
  }, []);

  // 2. Connect Socket.IO
  useEffect(() => {
    const newSocket = io(
      'https://krikbuzz-backend-jte1.onrender.com'
    );

    setSocket(newSocket);

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // 3. Handle chat and live score events
  useEffect(() => {
    if (!socket) return;

    const handleChatMessage = (newMessage) => {
      setMessages((prevMessages) => [
        ...prevMessages,
        newMessage
      ]);
    };

    const handleChatBlocked = (warning) => {
      alert(warning);
    };
    const handleBallReplay = (data) => {
      if (data && Array.isArray(data.balls)) {
        setBalls(data.balls);
        console.log('Ball replay received:', data.balls.length);
      }
    };
    const handleScoreUpdate = (newScore) => {
      setScoreData((prev) => ({
        ...prev,
        ...newScore
      }));

      if (newScore.score) {
        const [newRuns, newWickets] =
          newScore.score.split('/').map(Number);

        setRuns(newRuns);
        setWickets(newWickets);
      }
    };

    socket.on('chatMessage', handleChatMessage);
    socket.on('chatBlocked', handleChatBlocked);
    socket.on('scoreUpdate', handleScoreUpdate);
    socket.on('ballReplay', handleBallReplay);

    return () => {
      socket.off('chatMessage', handleChatMessage);
      socket.off('chatBlocked', handleChatBlocked);
      socket.off('scoreUpdate', handleScoreUpdate);
      socket.off('ballReplay', handleBallReplay);
    };
  }, [socket]);

  // 4. Update cricket score
  async function updateScore(ballRuns, wicket = false) {
    try {
      const response = await fetch(
        'https://krikbuzz-backend-jte1.onrender.com/api/balls',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            runs: ballRuns,
            extras: 0,
            isLegal: true,
            wicket
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ball save failed');
      }

      const scoreResponse = await fetch(
        'https://krikbuzz-backend-jte1.onrender.com/api/score'
      );

      const scoreData = await scoreResponse.json();

      if (!scoreResponse.ok) {
        throw new Error('Score fetch failed');
      }

      setScoreData(scoreData);

      const [newRuns, newWickets] =
        scoreData.score.split('/').map(Number);

      setRuns(newRuns);
      setWickets(newWickets);

      console.log('Ball saved:', data.ball);
      console.log('Updated score:', scoreData.score);

    } catch (error) {
      console.error('Score update error:', error);
    }
  }

  // 5. Next over prediction
  function predictRuns() {
    const nextPrediction = Math.floor(Math.random() * 10) + 1;
    setPrediction(nextPrediction);
  }

  // 6. Send fan chat message
  function sendMessage() {
    if (message.trim() === '' || !socket) return;

    socket.emit('chatMessage', {
      username: username,
      text: message
    });

    setMessage('');
  }

  // 7. Ask Match
  function askAI() {
    if (!aiQuestion.trim()) return;

    if (!scoreData) {
      setAiAnswer('Score is still loading. Please try again.');
      return;
    }

    const question = aiQuestion.toLowerCase();
    let answer = '';

    if (question.includes('score')) {
      answer = `Current score: ${scoreData.team1} ${scoreData.score}`;
    } else if (question.includes('team')) {
      answer = `Today's match is ${scoreData.team1} vs ${scoreData.team2}`;
    } else if (question.includes('over')) {
      answer = `Current overs: ${scoreData.overs}`;
    } else if (question.includes('wicket')) {
      answer = `Current score: ${scoreData.score}`;
    } else {
      answer = 'I can answer questions about score, teams, overs and wickets.';
    }

    setAiAnswer(answer);
    setAiQuestion('');
  }

  return (
    <div className="app">

      <header className="navbar">
        <h1>🏏 Krikbuzz Live</h1>
        <span>LIVE CRICKET SCORES</span>
      </header>

      <main className="container">

        <p className="live">
          ● {scoreData ? scoreData.status.toUpperCase() : 'LOADING...'}
        </p>

        <div className="fan-chat">
          <h3>💬 Fan Chat</h3>

          <div className="chat-messages">
            {messages.map((msg, index) => (
              <p key={index}>
                <strong>{msg.username}:</strong> {msg.text}
              </p>
            ))}
          </div>

          <div className="ai-commentary">
            <h3>🤖 AI Match Commentary</h3>

            <p>
              India is building a strong partnership.
              The next few overs could be important!
            </p>

            <h3>Ask the Match</h3>
            <p>Want to know something about this match?</p>

            <input
              type="text"
              placeholder="Ask a match question..."
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
            />

            <button onClick={askAI}>Ask AI</button>

            <p>{aiAnswer}</p>
          </div>

          <div className="chat-input">
            <input
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button onClick={sendMessage}>Send</button>
          </div>
        </div>

        <section className="score-card">

          <h2>India vs Australia</h2>
          <p className="match-info">
            3rd ODI • India Tour of Australia
          </p>

          <div className="score">

            <h1>
              {scoreData
                ? `${scoreData.team1} ${scoreData.score}`
                : 'Loading score...'}
            </h1>

            <p>
              Overs: {scoreData ? scoreData.overs : 'Loading...'}
            </p>

            <div className="score-buttons">
              <button onClick={() => updateScore(1, false)}>
                +1 Run
              </button>

              <button onClick={() => updateScore(4, false)}>
                +4 Runs
              </button>

              <button onClick={() => updateScore(6, false)}>
                +6 Runs
              </button>

              <button onClick={() => updateScore(0, true)}>
                Wicket
              </button>
            </div>

            <div className="prediction">
              <h3>🤖 Next Over Prediction</h3>

              <p>Expected Runs: {prediction}</p>

              <button onClick={predictRuns}>
                Predict Next Over
              </button>
            </div>

          </div>

          <div className="teams">

            {scoreData && (
              <div className="backend-status">
                <h3>Backend Connection: Successful</h3>
                <p>Team: {scoreData.team1} vs {scoreData.team2}</p>
                <p>Score: {scoreData.score}</p>
                <p>Overs: {scoreData.overs}</p>
                <p>Status: {scoreData.status}</p>
              </div>
            )}

            <div>
              <h3>
                🇦🇺 {scoreData ? scoreData.team2 : 'Australia'}
              </h3>

              <p>
                {scoreData
                  ? 'Waiting for batting update'
                  : 'Loading...'}
              </p>
            </div>

          </div>

          <p className="status">
            India need a strong finish!
          </p>

          <div className="match-details">
            <h3>Match Details</h3>
            <p>Venue: Melbourne Cricket Ground</p>
            <p>Batting: India</p>
            <p>Current Run Rate: 6.39</p>
            <p>Wickets: {wickets}</p>
          </div>

          <div className="recent-balls">
            <h3>Recent Balls</h3>
            <div className="balls">
              {balls.slice(-6).map((ball) => (
                <span key={ball.sequence}>
                  {ball.wicket ? 'W' : ball.runs}
                </span>
              ))}
            </div>
          </div>

        </section>
      </main>
    </div>
  );
}

export default App;
