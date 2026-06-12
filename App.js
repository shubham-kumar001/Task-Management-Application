import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Configure axios
axios.defaults.baseURL = 'http://localhost:5000/api';

function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isLogin, setIsLogin] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);

    // Auth form state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [authLoading, setAuthLoading] = useState(false);
    const [error, setError] = useState('');

    // Task form state
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
        dueDate: ''
    });

    // Check if user is logged in
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchUser();
            fetchTasks();
        } else {
            setLoading(false);
        }
    }, [token]);

    const fetchUser = async() => {
        try {
            const res = await axios.get('/auth/me');
            setUser(res.data.user);
        } catch (error) {
            console.error('Error fetching user');
            localStorage.removeItem('token');
            setToken(null);
        } finally {
            setLoading(false);
        }
    };

    const fetchTasks = async() => {
        try {
            const res = await axios.get('/tasks');
            setTasks(res.data.tasks);
        } catch (error) {
            console.error('Error fetching tasks');
        }
    };

    const handleLogin = async(e) => {
        e.preventDefault();
        setAuthLoading(true);
        setError('');
        try {
            const res = await axios.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
            setToken(res.data.token);
            setUser(res.data.user);
        } catch (error) {
            setError('Invalid email or password');
        }
        setAuthLoading(false);
    };

    const handleRegister = async(e) => {
        e.preventDefault();
        setAuthLoading(true);
        setError('');
        try {
            const res = await axios.post('/auth/register', { name, email, password });
            localStorage.setItem('token', res.data.token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
            setToken(res.data.token);
            setUser(res.data.user);
        } catch (error) {
            setError('User already exists or invalid data');
        }
        setAuthLoading(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setToken(null);
        setUser(null);
        setTasks([]);
    };

    const createTask = async(e) => {
        e.preventDefault();
        if (!newTask.title.trim()) {
            alert('Title is required');
            return;
        }
        try {
            const res = await axios.post('/tasks', newTask);
            setTasks([res.data.task, ...tasks]);
            setShowTaskModal(false);
            setNewTask({ title: '', description: '', priority: 'medium', status: 'pending', dueDate: '' });
        } catch (error) {
            alert('Failed to create task');
        }
    };

    const updateTaskStatus = async(taskId, status) => {
        try {
            const res = await axios.put(`/tasks/${taskId}`, { status });
            setTasks(tasks.map(t => t._id === taskId ? res.data.task : t));
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const deleteTask = async(taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await axios.delete(`/tasks/${taskId}`);
            setTasks(tasks.filter(t => t._id !== taskId));
        } catch (error) {
            alert('Failed to delete task');
        }
    };

    // Calculate statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const highPriorityTasks = tasks.filter(t => t.priority === 'high').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Loading screen
    if (loading) {
        return ( <
            div className = "loading-container" >
            <
            div className = "spinner" > < /div> <
            p > Loading your workspace... < /p> < /
            div >
        );
    }

    // Login/Register Screen
    if (!token) {
        return ( <
            div className = "auth-container" >
            <
            div className = "auth-card" >
            <
            div className = "auth-logo" >
            <
            div className = "logo-icon" > ✓ < /div> <
            h1 > TaskFlow < /h1> < /
            div > <
            p className = "auth-subtitle" > Manage your tasks efficiently < /p>

            <
            div className = "auth-tabs" >
            <
            button className = { `tab ${isLogin ? 'active' : ''}` }
            onClick = {
                () => setIsLogin(true)
            } >
            Login <
            /button> <
            button className = { `tab ${!isLogin ? 'active' : ''}` }
            onClick = {
                () => setIsLogin(false)
            } >
            Register <
            /button> < /
            div >

            {
                error && < div className = "error-message" > { error } < /div>}

                {
                    isLogin ? ( <
                        form onSubmit = { handleLogin } >
                        <
                        input type = "email"
                        placeholder = "Email Address"
                        value = { email }
                        onChange = {
                            (e) => setEmail(e.target.value)
                        }
                        required /
                        >
                        <
                        input type = "password"
                        placeholder = "Password"
                        value = { password }
                        onChange = {
                            (e) => setPassword(e.target.value)
                        }
                        required /
                        >
                        <
                        button type = "submit"
                        disabled = { authLoading } > { authLoading ? 'Logging in...' : 'Login' } <
                        /button> < /
                        form >
                    ) : ( <
                        form onSubmit = { handleRegister } >
                        <
                        input type = "text"
                        placeholder = "Full Name"
                        value = { name }
                        onChange = {
                            (e) => setName(e.target.value)
                        }
                        required /
                        >
                        <
                        input type = "email"
                        placeholder = "Email Address"
                        value = { email }
                        onChange = {
                            (e) => setEmail(e.target.value)
                        }
                        required /
                        >
                        <
                        input type = "password"
                        placeholder = "Password (min 6 characters)"
                        value = { password }
                        onChange = {
                            (e) => setPassword(e.target.value)
                        }
                        required /
                        >
                        <
                        button type = "submit"
                        disabled = { authLoading } > { authLoading ? 'Creating Account...' : 'Register' } <
                        /button> < /
                        form >
                    )
                } <
                /div> < /
                div >
            );
        }

        // Main Dashboard
        return ( <
            div className = "dashboard" > { /* Sidebar */ } <
            aside className = "sidebar" >
            <
            div className = "sidebar-header" >
            <
            div className = "logo" >
            <
            div className = "logo-icon-small" > ✓ < /div> <
            span > TaskFlow < /span> < /
            div > <
            /div>

            <
            nav className = "sidebar-nav" >
            <
            button className = "nav-item active" >
            <
            span > 📊 < /span> Dashboard < /
            button > <
            button className = "nav-item" >
            <
            span > ✅ < /span> My Tasks < /
            button > <
            button className = "nav-item" >
            <
            span > 📅 < /span> Calendar < /
            button > <
            button className = "nav-item" >
            <
            span > ⚙️ < /span> Settings < /
            button > <
            /nav>

            <
            div className = "sidebar-footer" >
            <
            div className = "user-info" >
            <
            div className = "user-avatar" > { user ? .name ? .charAt(0) || 'U' } < /div> <
            div className = "user-details" >
            <
            span className = "user-name" > { user ? .name ? .split(' ')[0] || 'User' } < /span> <
            span className = "user-email" > { user ? .email } < /span> < /
            div > <
            /div> <
            button className = "logout-btn"
            onClick = { handleLogout } >
            Logout <
            /button> < /
            div > <
            /aside>

            { /* Main Content */ } <
            main className = "main-content" > { /* Header */ } <
            header className = "top-bar" >
            <
            h1 > Dashboard < /h1> <
            button className = "add-task-btn"
            onClick = {
                () => setShowTaskModal(true)
            } >
            +New Task <
            /button> < /
            header >

            { /* Statistics Cards */ } <
            div className = "stats-grid" >
            <
            div className = "stat-card" >
            <
            div className = "stat-icon blue" > 📋 < /div> <
            div className = "stat-info" >
            <
            h3 > Total Tasks < /h3> <
            p className = "stat-number" > { totalTasks } < /p> < /
            div > <
            /div> <
            div className = "stat-card" >
            <
            div className = "stat-icon green" > ✅ < /div> <
            div className = "stat-info" >
            <
            h3 > Completed < /h3> <
            p className = "stat-number" > { completedTasks } < /p> < /
            div > <
            /div> <
            div className = "stat-card" >
            <
            div className = "stat-icon orange" > 🔄 < /div> <
            div className = "stat-info" >
            <
            h3 > In Progress < /h3> <
            p className = "stat-number" > { inProgressTasks } < /p> < /
            div > <
            /div> <
            div className = "stat-card" >
            <
            div className = "stat-icon red" > ⏰ < /div> <
            div className = "stat-info" >
            <
            h3 > Pending < /h3> <
            p className = "stat-number" > { pendingTasks } < /p> < /
            div > <
            /div> <
            div className = "stat-card" >
            <
            div className = "stat-icon purple" > ⚠️ < /div> <
            div className = "stat-info" >
            <
            h3 > High Priority < /h3> <
            p className = "stat-number" > { highPriorityTasks } < /p> < /
            div > <
            /div> < /
            div >

            { /* Progress Section */ } <
            div className = "progress-section" >
            <
            div className = "progress-card" >
            <
            h3 > Overall Progress < /h3> <
            div className = "progress-circle" >
            <
            svg width = "120"
            height = "120" >
            <
            circle className = "progress-bg"
            r = "50"
            cx = "60"
            cy = "60" / >
            <
            circle className = "progress-fill"
            r = "50"
            cx = "60"
            cy = "60"
            style = {
                { strokeDashoffset: 314 - (314 * completionRate) / 100 }
            }
            /> < /
            svg > <
            div className = "progress-text" >
            <
            span className = "progress-percent" > { completionRate } % < /span> <
            span > Complete < /span> < /
            div > <
            /div> < /
            div > <
            /div>

            { /* Tasks List */ } <
            div className = "tasks-section" >
            <
            h2 > Your Tasks < /h2> <
            div className = "tasks-list" > {
                tasks.length === 0 ? ( <
                    div className = "empty-state" >
                    <
                    p > No tasks yet.Click "New Task"
                    to create one. < /p> < /
                    div >
                ) : (
                        tasks.map(task => ( <
                            div key = { task._id }
                            className = { `task-card priority-${task.priority}` } >
                            <
                            div className = "task-header" >
                            <
                            h3 > { task.title } < /h3> <
                            button className = "delete-btn"
                            onClick = {
                                () => deleteTask(task._id)
                            } > ✕ < /button> < /
                            div > {
                                task.description && < p className = "task-desc" > { task.description } < /p>} <
                                div className = "task-footer" >
                                <
                                select
                                value = { task.status }
                                onChange = {
                                    (e) => updateTaskStatus(task._id, e.target.value)
                                }
                                className = { `status-${task.status}` } >
                                <
                                option value = "pending" > Pending < /option> <
                                option value = "in-progress" > In Progress < /option> <
                                option value = "completed" > Completed < /option> < /
                                select > <
                                span className = { `priority-badge ${task.priority}` } > { task.priority } <
                                /span> < /
                                div > {
                                    task.dueDate && ( <
                                        div className = "task-date" >
                                        Due: { new Date(task.dueDate).toLocaleDateString() } <
                                        /div>
                                    )
                                } <
                                /div>
                            )))
                    } <
                    /div> < /
                div > <
                /main>

                { /* Task Modal */ } {
                    showTaskModal && ( <
                        div className = "modal"
                        onClick = {
                            () => setShowTaskModal(false)
                        } >
                        <
                        div className = "modal-content"
                        onClick = {
                            (e) => e.stopPropagation()
                        } >
                        <
                        h2 > Create New Task < /h2> <
                        form onSubmit = { createTask } >
                        <
                        input type = "text"
                        placeholder = "Task Title *"
                        value = { newTask.title }
                        onChange = {
                            (e) => setNewTask({...newTask, title: e.target.value })
                        }
                        required /
                        >
                        <
                        textarea placeholder = "Description (optional)"
                        rows = "4"
                        value = { newTask.description }
                        onChange = {
                            (e) => setNewTask({...newTask, description: e.target.value })
                        }
                        /> <
                        select value = { newTask.priority }
                        onChange = {
                            (e) => setNewTask({...newTask, priority: e.target.value })
                        } >
                        <
                        option value = "low" > Low Priority < /option> <
                        option value = "medium" > Medium Priority < /option> <
                        option value = "high" > High Priority < /option> < /
                        select > <
                        input type = "date"
                        value = { newTask.dueDate }
                        onChange = {
                            (e) => setNewTask({...newTask, dueDate: e.target.value })
                        }
                        /> <
                        button type = "submit" > Create Task < /button> < /
                        form > <
                        /div> < /
                        div >
                    )
                } <
                /div>
            );
        }

        export default App;