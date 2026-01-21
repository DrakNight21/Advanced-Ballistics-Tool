import React, { useState } from 'react';
import axios from 'axios';


function Login({ setToken }) {
    const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Signup
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        const endpoint = isLogin ? 'login' : 'register';
        
        try {
            const res = await axios.post(`http://localhost:5000/api/auth/${endpoint}`, {
                username,
                password
            });

            if (isLogin) {
                // If login success, save token and update App state
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('username', res.data.username);
                setToken(res.data.token);
            } else {
                // If register success, switch to login view
                alert("Registration successful! Please log in.");
                setIsLogin(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <div className="login-container">
            <div className="card login-card">
                <div className="card-header">
                    <h2 style={{ textAlign: 'center', color: '#38bdf8' }}>
                        {isLogin ? '🔐 ACCESS LOGIN' : '📝 NEW AGENT REGISTRATION'}
                    </h2>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Agent ID (Username)</label>
                            <input 
                                type="text" 
                                onChange={e => setUsername(e.target.value)} 
                                required 
                            />
                        </div>
                        <div className="input-group">
                            <label>Password</label>
                            <input 
                                type="password" 
                                onChange={e => setPassword(e.target.value)} 
                                required 
                            />
                        </div>
                        
                        {error && <p style={{ color: '#ef4444', textAlign: 'center' }}>{error}</p>}

                        <button className="btn btn-primary" type="submit">
                            {isLogin ? 'Authenticate' : 'Register'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '20px', color: '#94a3b8', cursor: 'pointer' }} 
                       onClick={() => setIsLogin(!isLogin)}>
                        {isLogin ? "Need an account? Register" : "Already have an account? Login"}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;