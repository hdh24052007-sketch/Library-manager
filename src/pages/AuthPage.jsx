import { useState } from 'react';

function AuthPage({ onLogin, onRegister }) {
    const [mode, setMode] = useState('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const changeMode = (nextMode) => {
        setMode(nextMode);
        setError('');
    };

    const submit = (event) => {
        event.preventDefault();
        const normalizedEmail = email.trim().toLowerCase();

        if (mode === 'register') {
            if (password.length < 8) {
                setError('Mật khẩu cần có ít nhất 8 ký tự.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Mật khẩu xác nhận chưa khớp.');
                return;
            }
            if (!onRegister({ name: name.trim(), email: normalizedEmail, password })) {
                setError('Email này đã được đăng ký trong phiên hiện tại.');
            }
            return;
        }

        if (!onLogin({ email: normalizedEmail, password })) {
            setError('Email hoặc mật khẩu không đúng.');
        }
    };

    return <main className="auth-layout">
        <section className="auth-story">
            <a className="brand auth-brand" href="#login" aria-label="Library">
                <span className="brand-mark"><span /><span /><span /></span>
                <span className="brand-name">Library<small>THƯ VIỆN CỘNG ĐỒNG</small></span>
            </a>
            <div className="auth-story-copy">
                <p className="auth-eyebrow">MỖI CUỐN SÁCH, MỘT HÀNH TRÌNH</p>
                <h1>Nơi những câu chuyện tìm thấy người đọc.</h1>
                <p>Không gian dành cho người giữ nhịp tri thức và kết nối cộng đồng yêu sách.</p>
            </div>
            <p className="auth-story-footer">LIBRARY <span>·</span> ĐỌC, KẾT NỐI, LỚN LÊN</p>
        </section>

        <section className="auth-panel">
            <div className="auth-form-wrap">
                <p className="auth-eyebrow">KHU VỰC THỦ THƯ</p>
                <h2>{mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản thủ thư'}</h2>
                <p className="auth-description">{mode === 'login' ? 'Đăng nhập để tiếp tục quản lý thư viện.' : 'Tạo hồ sơ để bắt đầu sử dụng hệ thống.'}</p>

                <form className="auth-form" onSubmit={submit}>
                    {mode === 'register' && <label>Họ và tên<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Tên thủ thư" required /></label>}
                    <label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="thuthu@example.com" required /></label>
                    <label>Mật khẩu<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ít nhất 8 ký tự" minLength={mode === 'register' ? 8 : undefined} required /></label>
                    {mode === 'register' && <label>Nhập lại mật khẩu<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Nhập lại mật khẩu" required /></label>}
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <button className="primary-button auth-submit" type="submit">{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
                </form>

                <p className="auth-switch">{mode === 'login' ? 'Chưa có tài khoản thủ thư?' : 'Đã có tài khoản?'} <button type="button" onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Tạo tài khoản' : 'Đăng nhập'}</button></p>
                <p className="auth-demo-note">Bản demo: tài khoản chỉ tồn tại trong phiên trình duyệt này; chưa kết nối máy chủ xác thực.</p>
            </div>
        </section>
    </main>;
}

export default AuthPage;