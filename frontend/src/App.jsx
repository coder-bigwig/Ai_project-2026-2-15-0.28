import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import TeacherDashboard from './TeacherDashboard';
import StudentCourseList from './StudentCourseList';
import ExperimentWorkspace from './ExperimentWorkspace';
import FloatingAIAssistant from './FloatingAIAssistant';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';
const REMEMBER_ME_KEY = 'rememberMe';
const REMEMBERED_USERNAME_KEY = 'rememberedUsername';
const REMEMBERED_PASSWORD_KEY = 'rememberedPassword';

function App() {
    const [rememberMe, setRememberMe] = useState(() => localStorage.getItem(REMEMBER_ME_KEY) === 'true');
    const [username, setUsername] = useState(() => {
        const rememberedUsername = localStorage.getItem(REMEMBERED_USERNAME_KEY);
        if (rememberedUsername) return rememberedUsername;
        return localStorage.getItem('username') || '';
    });
    const [password, setPassword] = useState(() => localStorage.getItem(REMEMBERED_PASSWORD_KEY) || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('isLoggedIn'));
    const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole') || null);

    useEffect(() => {
        if (rememberMe) {
            localStorage.setItem(REMEMBER_ME_KEY, 'true');
            return;
        }

        localStorage.setItem(REMEMBER_ME_KEY, 'false');
        localStorage.removeItem(REMEMBERED_USERNAME_KEY);
        localStorage.removeItem(REMEMBERED_PASSWORD_KEY);
    }, [rememberMe]);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!username.trim()) {
            alert('请输入用户名');
            return;
        }

        setIsLoading(true);
        try {
            const loginRes = await axios.post(`${API_BASE_URL}/api/auth/login`, {
                username: username.trim(),
                password
            });

            localStorage.setItem('username', loginRes.data.username);
            localStorage.setItem('userRole', loginRes.data.role);
            localStorage.setItem('isLoggedIn', 'true');

            if (loginRes.data.real_name) localStorage.setItem('real_name', loginRes.data.real_name);
            else localStorage.removeItem('real_name');

            if (loginRes.data.class_name) localStorage.setItem('class_name', loginRes.data.class_name);
            else localStorage.removeItem('class_name');

            if (loginRes.data.student_id) localStorage.setItem('student_id', loginRes.data.student_id);
            else localStorage.removeItem('student_id');

            if (loginRes.data.organization) localStorage.setItem('organization', loginRes.data.organization);
            else localStorage.removeItem('organization');

            if (rememberMe) {
                localStorage.setItem(REMEMBERED_USERNAME_KEY, loginRes.data.username);
                localStorage.setItem(REMEMBERED_PASSWORD_KEY, password);
            } else {
                localStorage.removeItem(REMEMBERED_USERNAME_KEY);
                localStorage.removeItem(REMEMBERED_PASSWORD_KEY);
            }

            setUsername(loginRes.data.username);
            setUserRole(loginRes.data.role);
            setIsLoggedIn(true);
        } catch (error) {
            console.error('登录失败:', error);
            alert(error.response?.data?.detail || '登录失败，请重试');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={
                        !isLoggedIn ? (
                            <LoginView
                                username={username}
                                setUsername={setUsername}
                                password={password}
                                setPassword={setPassword}
                                rememberMe={rememberMe}
                                setRememberMe={setRememberMe}
                                handleLogin={handleLogin}
                                isLoading={isLoading}
                            />
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
                />
                <Route
                    path="/workspace/:experimentId"
                    element={isLoggedIn ? <ExperimentWorkspace /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/"
                    element={
                        isLoggedIn ? (
                            (userRole === 'teacher' || userRole === 'admin') ? (
                                <TeacherDashboard username={username} userRole={userRole} />
                            ) : (
                                <StudentCourseList username={username} />
                            )
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
            </Routes>
            {isLoggedIn && <FloatingAIAssistant />}
        </BrowserRouter>
    );
}

function LoginView({
    username,
    setUsername,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    handleLogin,
    isLoading
}) {
    return (
        <div className="simple-login-container">
            <div className="simple-login-card">
                <div className="simple-login-header">
                    <h1>福州理工学院 AI 编程实践教学平台</h1>
                </div>

                <form onSubmit={handleLogin} className="simple-login-form">
                    <div className="simple-form-group">
                        <label>账号</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="请输入账号"
                            disabled={isLoading}
                        />
                    </div>

                    <div className="simple-form-group">
                        <label>密码</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="请输入密码"
                            disabled={isLoading}
                        />
                    </div>

                    <div className="simple-form-remember">
                        <label>
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                disabled={isLoading}
                            />
                            <span>记住密码</span>
                        </label>
                    </div>

                    <button type="submit" className="simple-login-btn" disabled={isLoading}>
                        {isLoading ? '登录中...' : '登录'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default App;
