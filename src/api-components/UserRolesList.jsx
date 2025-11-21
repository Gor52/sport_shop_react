import { useEffect, useState } from 'react';
import { getUserRoles } from '../api/user-roles';
import './ListComponents.css';

export default function UserRolesList() {
    const [roles, setRoles] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadRoles = async () => {
        try {
            setLoading(true);
            const data = await getUserRoles();
            setRoles(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке ролей:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRoles();
    }, []);

    const handleRefresh = () => {
        loadRoles();
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <div>Загрузка ролей...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ color: 'red', padding: '20px' }}>
                <div>Ошибка: {error}</div>
                <button 
                    onClick={handleRefresh}
                    style={{ 
                        marginTop: '10px', 
                        padding: '8px 16px', 
                        backgroundColor: '#007bff', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Попробовать снова
                </button>
            </div>
        );
    }

    if (!roles.length) {
        return (
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <div>Ролей не найдено</div>
                <button 
                    onClick={handleRefresh}
                    style={{ 
                        marginTop: '10px', 
                        padding: '8px 16px', 
                        backgroundColor: '#28a745', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Обновить
                </button>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Список ролей пользователей ({roles.length})</h2>
                <button 
                    onClick={handleRefresh}
                    style={{ 
                        padding: '8px 16px', 
                        backgroundColor: '#6c757d', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Обновить
                </button>
            </div>
            
            <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {roles.map(role => (
                    <div key={role.id_role} style={{ 
                        border: '1px solid #dee2e6', 
                        padding: '20px', 
                        borderRadius: '8px',
                        backgroundColor: 'white',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        textAlign: 'center'
                    }}>
                        <div style={{ 
                            fontSize: '20px', 
                            fontWeight: 'bold', 
                            color: '#007bff',
                            marginBottom: '10px'
                        }}>
                            {role.title}
                        </div>
                        <div style={{ 
                            color: '#6c757d',
                            fontSize: '14px'
                        }}>
                            ID роли: {role.id_role}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}