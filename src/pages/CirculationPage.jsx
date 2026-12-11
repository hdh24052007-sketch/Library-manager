import { useState } from 'react';
import Icon from '../components/Icon';
import PageHeading from '../components/PageHeading';

function dateInputValue(date) {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
}

function CirculationPage({ loans, books, readers, query, filter, setFilter, onCreateLoan, onReturnLoan }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBookIsbn, setSelectedBookIsbn] = useState('');
    const [selectedReaderCode, setSelectedReaderCode] = useState('');
    const [dueDate, setDueDate] = useState(() => {
        const due = new Date();
        due.setDate(due.getDate() + 14);
        return dateInputValue(due);
    });
    const availableBooks = books.filter((book) => book.available > 0);
    const activeReaders = readers.filter((reader) => reader.status === 'Hoạt động');
    const visibleLoans = loans.filter((loan) => `${loan.title} ${loan.author} ${loan.reader}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'Tất cả' || loan.status === filter));

    const createLoan = (event) => {
        event.preventDefault();
        if (!selectedBookIsbn || !selectedReaderCode || !dueDate) return;
        onCreateLoan({ bookIsbn: selectedBookIsbn, readerCode: selectedReaderCode, dueDate });
        setSelectedBookIsbn('');
        setSelectedReaderCode('');
        setIsModalOpen(false);
    };

    return <section className="page-view">
        <PageHeading eyebrow="QUẢN LÝ LƯU THÔNG" title="Mượn & trả" description="Theo dõi hạn trả và tình trạng các phiếu mượn sách." action={<button className="primary-button" type="button" onClick={() => setIsModalOpen(true)}><Icon name="plus" size={18} /> Tạo phiếu mượn</button>} />
        <div className="page-summary-strip"><div><span>Đang mượn</span><strong>{loans.filter((loan) => loan.status === 'Đang mượn').length}</strong></div><div><span>Quá hạn</span><strong className="summary-alert">{loans.filter((loan) => loan.status === 'Quá hạn').length}</strong></div><div><span>Phiếu gần đây</span><strong>{loans.length}</strong></div></div>
        <section className="panel data-panel"><div className="panel-heading"><div><h2>Phiếu mượn gần đây</h2><p>Danh sách mượn trả cần theo dõi</p></div></div>
            <div className="table-toolbar"><div className="filter-tabs" role="group" aria-label="Lọc trạng thái phiếu mượn">{['Tất cả', 'Đang mượn', 'Quá hạn', 'Đã trả'].map((value) => <button type="button" key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value}</button>)}</div><span className="results-count">{visibleLoans.length} phiếu</span></div>
            <div className="table-scroll"><table><thead><tr><th>ĐẦU SÁCH</th><th>ĐỘC GIẢ</th><th>NGÀY MƯỢN</th><th>HẠN TRẢ</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>{visibleLoans.map((loan, index) => <tr key={`${loan.title}-${loan.reader}-${loan.borrowed}-${index}`}><td><div className="book-cell"><img src={`https://images.unsplash.com/${loan.cover}?auto=format&fit=crop&w=96&q=80`} alt="" /><span><strong>{loan.title}</strong><small>{loan.author}</small></span></div></td><td><div className="reader-cell"><span className={`reader-avatar avatar-${loan.color}`}>{loan.initials}</span>{loan.reader}</div></td><td>{loan.borrowed}</td><td className={loan.status === 'Quá hạn' ? 'overdue-date' : ''}>{loan.due}</td><td><span className={`status-pill ${loan.status === 'Quá hạn' ? 'status-overdue' : 'status-active'}`}><i />{loan.status}</span></td><td>{loan.status !== 'Đã trả' && <button className="row-action-button" type="button" onClick={() => onReturnLoan(loan)}>Đã trả sách</button>}</td></tr>)}</tbody></table>{visibleLoans.length === 0 && <div className="empty-state">Không tìm thấy phiếu mượn phù hợp.</div>}</div>
        </section>
        {isModalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}><section className="book-modal" role="dialog" aria-modal="true" aria-labelledby="loan-modal-title"><div className="modal-heading"><div><span className="modal-icon"><Icon name="repeat" /></span><h2 id="loan-modal-title">Tạo phiếu mượn</h2><p>Chọn đầu sách và độc giả cho lượt mượn mới.</p></div><button type="button" className="icon-button" aria-label="Đóng" onClick={() => setIsModalOpen(false)}><Icon name="close" /></button></div><form onSubmit={createLoan}><label>Đầu sách<select value={selectedBookIsbn} onChange={(event) => setSelectedBookIsbn(event.target.value)} required><option value="" disabled>Chọn đầu sách</option>{availableBooks.map((book) => <option key={book.isbn} value={book.isbn}>{book.title} · Còn {book.available}</option>)}</select></label><label>Độc giả<select value={selectedReaderCode} onChange={(event) => setSelectedReaderCode(event.target.value)} required><option value="" disabled>Chọn độc giả</option>{activeReaders.map((reader) => <option key={reader.code} value={reader.code}>{reader.name}</option>)}</select></label><label>Hạn trả<input type="date" value={dueDate} min={dateInputValue(new Date())} onChange={(event) => setDueDate(event.target.value)} required /></label><div className="modal-actions"><button className="cancel-button" type="button" onClick={() => setIsModalOpen(false)}>Hủy</button><button className="primary-button" type="submit" disabled={!availableBooks.length || !activeReaders.length}><Icon name="plus" size={17} /> Xác nhận mượn</button></div></form></section></div>}
    </section>;
}

export default CirculationPage;