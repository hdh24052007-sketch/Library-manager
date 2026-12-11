import { useState } from 'react';
import Icon from '../components/Icon';
import PageHeading from '../components/PageHeading';

function ReadersPage({ query, readers, loans, onAddReader, onEditReader, onToggleReaderStatus, onDeleteReader, canDeleteReader }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingReader, setEditingReader] = useState(null);
    const [readerName, setReaderName] = useState('');
    const [readerEmail, setReaderEmail] = useState('');
    const visibleReaders = readers.filter((reader) => `${reader.name} ${reader.code} ${reader.email}`.toLowerCase().includes(query.toLowerCase()));
    const currentDate = new Date();
    const activeReaderCount = readers.filter((reader) => reader.status === 'Hoạt động').length;
    const registrationsThisMonth = readers.filter((reader) => {
        const [day, month, year] = reader.joined.split('/').map(Number);
        return day && month === currentDate.getMonth() + 1 && year === currentDate.getFullYear();
    }).length;

    const getBorrowedCount = (reader) => loans.filter((loan) => loan.status !== 'Đã trả'
        && (loan.readerCode === reader.code || (!loan.readerCode && loan.reader === reader.name))).length;

    const openAddReader = () => {
        setEditingReader(null);
        setReaderName('');
        setReaderEmail('');
        setIsModalOpen(true);
    };

    const openEditReader = (reader) => {
        setEditingReader(reader);
        setReaderName(reader.name);
        setReaderEmail(reader.email);
        setIsModalOpen(true);
    };

    const addReader = (event) => {
        event.preventDefault();
        const name = readerName.trim();
        const email = readerEmail.trim();
        if (!name || !email) return;

        const nameParts = name.split(/\s+/);
        const initials = nameParts.slice(-2).map((part) => part[0]).join('').toUpperCase();
        if (editingReader) {
            onEditReader({ ...editingReader, name, initials, email });
            setEditingReader(null);
            setReaderName('');
            setReaderEmail('');
            setIsModalOpen(false);
            return;
        }

        let memberNumber = readers.length + 1;
        let code = `DG-${String(memberNumber).padStart(4, '0')}`;
        const existingCodes = new Set(readers.map((reader) => reader.code));
        while (existingCodes.has(code)) {
            memberNumber += 1;
            code = `DG-${String(memberNumber).padStart(4, '0')}`;
        }

        onAddReader({
            name,
            initials,
            code,
            email,
            joined: new Intl.DateTimeFormat('vi-VN').format(new Date()),
            borrowed: 0,
            status: 'Hoạt động',
            color: 'mint',
        });
        setReaderName('');
        setReaderEmail('');
        setIsModalOpen(false);
    };

    return <section className="page-view">
        <PageHeading eyebrow="HỒ SƠ THÀNH VIÊN" title="Độc giả" description="Quản lý thành viên và theo dõi hoạt động đọc sách." action={<button className="primary-button" type="button" onClick={openAddReader}><Icon name="plus" size={18} /> Thêm độc giả</button>} />
        <div className="page-summary-strip"><div><span>Tổng độc giả</span><strong>{readers.length.toLocaleString('vi-VN')}</strong></div><div><span>Đang hoạt động</span><strong>{activeReaderCount.toLocaleString('vi-VN')}</strong></div><div><span>Đăng ký tháng này</span><strong>+{registrationsThisMonth.toLocaleString('vi-VN')}</strong></div></div>
        <section className="panel data-panel"><div className="panel-heading"><div><h2>Danh sách độc giả</h2><p>Thông tin thành viên thư viện</p></div><span className="results-count">{visibleReaders.length} độc giả</span></div>
            <div className="table-scroll"><table><thead><tr><th>ĐỘC GIẢ</th><th>MÃ THÀNH VIÊN</th><th>NGÀY THAM GIA</th><th>SÁCH ĐANG MƯỢN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>{visibleReaders.map((reader) => <tr key={reader.code}><td><div className="reader-cell"><span className={`reader-avatar avatar-${reader.color}`}>{reader.initials}</span><span className="reader-details"><strong>{reader.name}</strong><small>{reader.email}</small></span></div></td><td>{reader.code}</td><td>{reader.joined}</td><td>{getBorrowedCount(reader)} cuốn</td><td><span className={`status-pill ${reader.status === 'Hoạt động' ? 'status-active' : 'status-overdue'}`}><i />{reader.status}</span></td><td><div className="row-actions"><button className="row-action-button" type="button" aria-label={`${reader.status === 'Hoạt động' ? 'Tạm khóa' : 'Mở khóa'} ${reader.name}`} onClick={() => onToggleReaderStatus(reader.code)}>{reader.status === 'Hoạt động' ? 'Tạm khóa' : 'Mở khóa'}</button><button className="row-action-button" type="button" onClick={() => openEditReader(reader)}>Sửa</button><button className="row-action-button row-action-danger" type="button" aria-label={`Xóa độc giả ${reader.name}`} title={canDeleteReader(reader) ? `Xóa độc giả ${reader.name}` : 'Không thể xóa độc giả đang có phiếu mượn chưa trả.'} disabled={!canDeleteReader(reader)} onClick={() => { if (window.confirm(`Xóa độc giả "${reader.name}"?`)) onDeleteReader(reader.code); }}>Xóa</button></div></td></tr>)}</tbody></table>{visibleReaders.length === 0 && <div className="empty-state">Không tìm thấy độc giả phù hợp.</div>}</div>
        </section>
        {isModalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setIsModalOpen(false); setEditingReader(null); } }}><section className="book-modal" role="dialog" aria-modal="true" aria-labelledby="reader-modal-title"><div className="modal-heading"><div><span className="modal-icon"><Icon name="users" /></span><h2 id="reader-modal-title">{editingReader ? 'Chỉnh sửa độc giả' : 'Thêm độc giả'}</h2><p>{editingReader ? 'Cập nhật thông tin độc giả.' : 'Tạo hồ sơ thành viên thư viện mới.'}</p></div><button type="button" className="icon-button" aria-label="Đóng" onClick={() => { setIsModalOpen(false); setEditingReader(null); }}><Icon name="close" /></button></div><form onSubmit={addReader}><label>Họ và tên<input autoFocus value={readerName} onChange={(event) => setReaderName(event.target.value)} placeholder="Tên độc giả" required /></label><label>Email<input type="email" value={readerEmail} onChange={(event) => setReaderEmail(event.target.value)} placeholder="email@example.com" required /></label><div className="modal-actions"><button className="cancel-button" type="button" onClick={() => { setIsModalOpen(false); setEditingReader(null); }}>Hủy</button><button className="primary-button" type="submit">{editingReader ? 'Lưu thay đổi' : <><Icon name="plus" size={17} /> Lưu độc giả</>}</button></div></form></section></div>}
    </section>;
}

export default ReadersPage;
