import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getUsers, createUser, updateUser, deleteUser } from '../api/users';
import { getUserRoles } from '../api/user-roles';
import './ListComponents.css';

export default function UsersList() {
    const { theme } = useTheme();
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        login: '',
        password: '',
        email: '',
        last_name: '',
        first_name: '',
        middle_name: '',
        phone_number: '',
        default_address: '',
        personal_discount: 0,
        id_role: 1
    });

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await getUsers();
            setUsers(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке пользователей:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
        loadRoles();
    }, []);

    const loadRoles = async () => {
        try {
            const data = await getUserRoles();
            setRoles(data);
        } catch (err) {
            console.error('Ошибка при загрузке ролей:', err);
        }
    };

    const handleRefresh = () => {
        loadUsers();
    };

    const handleAdd = () => {
        setEditingUser(null);
        setFormData({
            login: '',
            password: '',
            email: '',
            last_name: '',
            first_name: '',
            middle_name: '',
            phone_number: '',
            default_address: '',
            personal_discount: 0,
            id_role: 1
        });
        setShowForm(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            login: user.login,
            password: '',
            email: user.email,
            last_name: user.last_name,
            first_name: user.first_name,
            middle_name: user.middle_name || '',
            phone_number: user.phone_number || '',
            default_address: user.default_address || '',
            personal_discount: user.personal_discount || 0,
            id_role: user.role_id || 1
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
            return;
        }
        try {
            await deleteUser(id);
            loadUsers();
        } catch (err) {
            alert('Ошибка при удалении пользователя: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                last_name: formData.last_name.trim(),
                first_name: formData.first_name.trim(),
                middle_name: formData.middle_name ? formData.middle_name.trim() : null,
                login: formData.login.trim(),
                email: formData.email.trim(),
                phone_number: formData.phone_number ? formData.phone_number.trim() : null,
                default_address: formData.default_address ? formData.default_address.trim() : null,
                personal_discount: parseInt(formData.personal_discount) || 0,
                role_id: parseInt(formData.id_role)
            };
            
            if (!submitData.last_name || !submitData.first_name || !submitData.login || !submitData.email) {
                alert('Все обязательные поля должны быть заполнены');
                return;
            }
            if (!submitData.role_id) {
                alert('Выберите роль');
                return;
            }
            
            if (formData.password) {
                submitData.user_password = formData.password;
            }
            
            if (editingUser) {
                await updateUser(editingUser.id_user, submitData);
            } else {
                if (!formData.password) {
                    alert('Пароль обязателен для нового пользователя');
                    return;
                }
                await createUser(submitData);
            }
            setShowForm(false);
            loadUsers();
        } catch (err) {
            alert('Ошибка при сохранении пользователя: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingUser(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка пользователей...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-error">
                <div>Ошибка: {error}</div>
                <button 
                    onClick={handleRefresh}
                        className="list-btn list-btn-secondary"
                        style={{ marginTop: '1rem' }}
                >
                    Попробовать снова
                </button>
                </div>
            </div>
        );
    }

    if (!users.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список пользователей (0)</h2>
                    <div className="list-actions">
                        <button 
                            onClick={handleAdd}
                            className="list-btn list-btn-primary"
                        >
                            + Добавить
                        </button>
                <button 
                    onClick={handleRefresh}
                            className="list-btn list-btn-default"
                >
                    Обновить
                </button>
                    </div>
                </div>
                <div className="list-empty">
                    <div>Пользователей не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingUser ? 'Редактировать пользователя' : 'Добавить пользователя'}
                                </h3>
                                <button 
                                    className="list-modal-close"
                                    onClick={handleCancel}
                                    type="button"
                                >
                                    ×
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Логин
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.login}
                                        onChange={(e) => setFormData({ ...formData, login: e.target.value })}
                                        required
                                        placeholder="Введите логин"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Пароль {editingUser && <span className="list-form-help-text">(оставьте пустым, чтобы не менять)</span>}
                                    </label>
                                    <input
                                        type="password"
                                        className="list-form-input"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required={!editingUser}
                                        placeholder="Введите пароль"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        className="list-form-input"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                        placeholder="example@mail.com"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Фамилия
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.last_name}
                                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                        required
                                        placeholder="Введите фамилию"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Имя
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.first_name}
                                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                        required
                                        placeholder="Введите имя"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Отчество
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.middle_name}
                                        onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                                        placeholder="Введите отчество (необязательно)"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Телефон
                                    </label>
                                    <input
                                        type="tel"
                                        className="list-form-input"
                                        value={formData.phone_number}
                                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                        placeholder="+7 (999) 123-45-67"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Адрес по умолчанию
                                    </label>
                                    <textarea
                                        className="list-form-textarea"
                                        value={formData.default_address}
                                        onChange={(e) => setFormData({ ...formData, default_address: e.target.value })}
                                        placeholder="Введите адрес по умолчанию"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Персональная скидка (%)
                                    </label>
                                    <input
                                        type="number"
                                        className="list-form-input"
                                        min="0"
                                        max="100"
                                        value={formData.personal_discount}
                                        onChange={(e) => setFormData({ ...formData, personal_discount: parseInt(e.target.value) || 0 })}
                                        placeholder="0"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Роль
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.id_role}
                                        onChange={(e) => setFormData({ ...formData, id_role: parseInt(e.target.value) })}
                                    >
                                        {roles.map(role => (
                                            <option key={role.id_role} value={role.id_role}>{role.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="list-form-actions">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="list-form-btn list-form-btn-secondary"
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        type="submit"
                                        className="list-form-btn list-form-btn-primary"
                                    >
                                        {editingUser ? 'Сохранить' : 'Добавить'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`list-container ${theme}`}>
            <div className="list-header">
                <h2 className="list-title">Список пользователей ({users.length})</h2>
                <div className="list-actions">
                    <button 
                        onClick={handleAdd}
                        className="list-btn list-btn-primary"
                    >
                        + Добавить
                    </button>
                <button 
                    onClick={handleRefresh}
                        className="list-btn list-btn-default"
                >
                    Обновить
                </button>
            </div>
            </div>

            {showForm && (
                <div className={`list-modal ${theme}`}>
                    <div className={`list-modal-content ${theme}`}>
                        <div className="list-modal-header">
                            <h3 className="list-modal-title">
                                {editingUser ? 'Редактировать пользователя' : 'Добавить пользователя'}
                            </h3>
                            <button 
                                className="list-modal-close"
                                onClick={handleCancel}
                                type="button"
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Логин
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.login}
                                    onChange={(e) => setFormData({ ...formData, login: e.target.value })}
                                    required
                                    placeholder="Введите логин"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Пароль {editingUser && <span className="list-form-help-text">(оставьте пустым, чтобы не менять)</span>}
                                </label>
                                <input
                                    type="password"
                                    className="list-form-input"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required={!editingUser}
                                    placeholder="Введите пароль"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className="list-form-input"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    placeholder="example@mail.com"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Фамилия
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.last_name}
                                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                    required
                                    placeholder="Введите фамилию"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Имя
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.first_name}
                                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                    required
                                    placeholder="Введите имя"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Отчество
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.middle_name}
                                    onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                                    placeholder="Введите отчество (необязательно)"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Телефон
                                </label>
                                <input
                                    type="tel"
                                    className="list-form-input"
                                    value={formData.phone_number}
                                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                    placeholder="+7 (999) 123-45-67"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Адрес по умолчанию
                                </label>
                                <textarea
                                    className="list-form-textarea"
                                    value={formData.default_address}
                                    onChange={(e) => setFormData({ ...formData, default_address: e.target.value })}
                                    placeholder="Введите адрес по умолчанию"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Персональная скидка (%)
                                </label>
                                <input
                                    type="number"
                                    className="list-form-input"
                                    min="0"
                                    max="100"
                                    value={formData.personal_discount}
                                    onChange={(e) => setFormData({ ...formData, personal_discount: parseInt(e.target.value) || 0 })}
                                    placeholder="0"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Роль
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.id_role}
                                    onChange={(e) => setFormData({ ...formData, id_role: parseInt(e.target.value) })}
                                >
                                    {roles.map(role => (
                                        <option key={role.id_role} value={role.id_role}>{role.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="list-form-actions">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="list-form-btn list-form-btn-secondary"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="list-form-btn list-form-btn-primary"
                                >
                                    {editingUser ? 'Сохранить' : 'Добавить'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <div style={{ display: 'grid', gap: '15px' }}>
                {users.map(user => (
                    <div key={user.id_user} style={{ 
                        border: '1px solid #dee2e6', 
                        padding: '20px', 
                        borderRadius: '8px',
                        backgroundColor: 'white',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ marginBottom: '10px' }}>
                            <strong style={{ color: '#495057' }}>ФИО:</strong> 
                            <span style={{ marginLeft: '8px', color: '#007bff' }}>
                                {user.last_name} {user.first_name} {user.middle_name || ''}
                            </span>
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                            <strong style={{ color: '#495057' }}>Логин:</strong> 
                            <span style={{ marginLeft: '8px', color: "black" }}>{user.login}</span>
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                            <strong style={{ color: '#495057' }}>Email:</strong> 
                            <span style={{ marginLeft: '8px', color: "black" }}>{user.email}</span>
                        </div>
                        {user.phone_number && (
                            <div style={{ marginBottom: '10px' }}>
                                <strong style={{ color: '#495057' }}>Телефон:</strong> 
                                <span style={{ marginLeft: '8px', color: "black" }}>{user.phone_number}</span>
                            </div>
                        )}
                        {user.default_address && (
                            <div style={{ marginBottom: '10px' }}>
                                <strong style={{ color: '#495057' }}>Адрес по умолчанию:</strong> 
                                <span style={{ marginLeft: '8px', color: "black" }}>{user.default_address}</span>
                            </div>
                        )}
                        <div style={{ marginBottom: '10px' }}>
                            <strong style={{ color: '#495057' }}>Персональная скидка:</strong> 
                            <span 
                                style={{ 
                                    marginLeft: '8px', 
                                    padding: '4px 8px', 
                                    borderRadius: '4px', 
                                    backgroundColor: user.personal_discount > 0 ? '#d4edda' : '#f8d7da',
                                    color: user.personal_discount > 0 ? '#155724' : '#721c24'
                                }}
                            >
                                {user.personal_discount}%
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button
                                onClick={() => handleEdit(user)}
                                style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#ffc107',
                                    color: 'black',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(user.id_user)}
                                style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#dc3545',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}