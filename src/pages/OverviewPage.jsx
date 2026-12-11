import { useState } from 'react';
import Icon from '../components/Icon';

function parseDate(value) {
    if (typeof value !== 'string') return null;
    const [day, month, year] = value.split('/').map(Number);
    if (!day || !month || !year) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
}

function OverviewPage({ books, readers, loans, filteredLoans, filter, setFilter, currentLibrarian, onAddBook, onReturnLoan, onDeleteLoan }) {
    const [activeMenu, setActiveMenu] = useState(null);
    const [selectedLoan, setSelectedLoan] = useState(null);
    const today = new Date();
    const currentYear = today.getFullYear();
    const totalCopies = books.reduce((sum, book) => sum + book.total, 0);
    const activeReaders = readers.filter((reader) => reader.status === 'Hoạt động');
    const activeLoans = loans.filter((loan) => loan.status !== 'Đã trả');
    const overdueLoans = loans.filter((loan) => loan.status === 'Quá hạn');
    const monthlyBorrowCounts = Array(12).fill(0);
    const monthlyReturnCounts = Array(12).fill(0);

    loans.forEach((loan) => {
        const borrowedDate = parseDate(loan.borrowed);
        const returnedDate = parseDate(loan.returnedAt);
        if (borrowedDate && borrowedDate.getFullYear() === currentYear) monthlyBorrowCounts[borrowedDate.getMonth()] += 1;
        if (returnedDate && returnedDate.getFullYear() === currentYear) monthlyReturnCounts[returnedDate.getMonth()] += 1;
    });

    const maxBorrowCount = Math.max(...monthlyBorrowCounts, ...monthlyReturnCounts, 0);
    const chartMax = Math.max(4, Math.ceil(maxBorrowCount / 4) * 4);
    const chartAxisLabels = [chartMax, Math.round(chartMax * 0.75), Math.round(chartMax * 0.5), 0];
    const currentMonth = today.getMonth();
    const previousMonth = new Date(currentYear, currentMonth - 1, 1);
    const previousMonthBorrowCount = loans.filter((loan) => {
        const borrowedDate = parseDate(loan.borrowed);
        return borrowedDate && borrowedDate.getFullYear() === previousMonth.getFullYear()
            && borrowedDate.getMonth() === previousMonth.getMonth();
    }).length;
    const currentMonthBorrowCount = monthlyBorrowCounts[currentMonth];
    const monthlyGrowth = previousMonthBorrowCount
        ? `${((currentMonthBorrowCount - previousMonthBorrowCount) / previousMonthBorrowCount * 100).toFixed(1)}%`
        : currentMonthBorrowCount ? 'Mới' : '—';
    const popularBooks = [...loans.reduce((counts, loan) => {
        const key = loan.bookIsbn || `${loan.title}-${loan.author}`;
        const current = counts.get(key) || { ...loan, count: 0 };
        current.count += 1;
        counts.set(key, current);
        return counts;
    }, new Map()).values()].sort((first, second) => second.count - first.count).slice(0, 3);
    const dateLabel = new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(today).toUpperCase();
    const hour = today.getHours();
    const greeting = hour < 12 ? 'buổi sáng' : hour < 18 ? 'buổi chiều' : 'buổi tối';
    const librarianName = currentLibrarian.name.trim().split(/\s+/).slice(-1)[0];

    return <>
        <section className="welcome-row">
            <div><p className="eyebrow">{dateLabel} <span className="eyebrow-dot"></span></p><h1>Tổng quan thư viện</h1><p className="welcome-copy">Chào {greeting}, {librarianName}. Đây là những gì đang diễn ra hôm nay.</p></div>
            <button className="primary-button" type="button" onClick={onAddBook}><Icon name="plus" size={18} /> Thêm đầu sách</button>
        </section>
        <section className="metrics-grid" aria-label="Chỉ số thư viện">
            <article className="metric-card metric-books"><div className="metric-top"><span>Tổng số bản</span><span className="metric-icon"><Icon name="book" size={18} /></span></div><div className="metric-value">{totalCopies.toLocaleString('vi-VN')}</div><p>{books.length.toLocaleString('vi-VN')} đầu sách trong kho</p><div className="metric-decoration book-decoration"><span /><span /><span /></div></article>
            <article className="metric-card metric-readers"><div className="metric-top"><span>Độc giả hoạt động</span><span className="metric-icon"><Icon name="users" size={18} /></span></div><div className="metric-value">{activeReaders.length.toLocaleString('vi-VN')}</div><p>trên tổng số {readers.length.toLocaleString('vi-VN')} độc giả</p><div className="mini-avatars">{activeReaders.slice(0, 3).map((reader) => <i key={reader.code}>{reader.initials}</i>)}{activeReaders.length > 3 && <i>+{activeReaders.length - 3}</i>}</div></article>
            <article className="metric-card metric-loans"><div className="metric-top"><span>Phiếu chưa trả</span><span className="metric-icon"><Icon name="repeat" size={18} /></span></div><div className="metric-value">{activeLoans.length.toLocaleString('vi-VN')}</div><p>trong tổng số {loans.length.toLocaleString('vi-VN')} phiếu</p><div className="metric-progress"><span style={{ width: `${loans.length ? (activeLoans.length / loans.length) * 100 : 0}%` }} /></div></article>
            <article className="metric-card metric-overdue"><div className="metric-top"><span>Chờ xử lý</span><span className="metric-icon"><Icon name="clock" size={18} /></span></div><div className="metric-value">{overdueLoans.length.toLocaleString('vi-VN')}</div><p>phiếu mượn đã quá hạn</p><a href="#activity" className="metric-link">Xem danh sách <span>→</span></a></article>
        </section>
        <section className="insights-grid">
            <article className="panel activity-chart"><div className="panel-heading"><div><h2>Lưu thông sách</h2><p>Lượt mượn và trả trong năm {currentYear}</p></div><span className="select-button">Năm {currentYear}</span></div>
                <div className="chart-legend"><span><i className="legend-borrow" /> Mượn sách</span><span><i className="legend-return" /> Trả sách</span><strong>{monthlyGrowth} tháng này</strong></div>
                <div className="chart-area" role="img" aria-label={`Biểu đồ lưu thông sách năm ${currentYear}`}><div className="chart-y-labels">{chartAxisLabels.map((label, index) => <span key={index}>{label}</span>)}</div><div className="chart-plot"><div className="chart-gridlines"><i /><i /><i /><i /></div><div className="chart-bars">{monthlyBorrowCounts.map((borrowCount, index) => {
                    const returnCount = monthlyReturnCounts[index];
                    return <div className="bar-group" key={index}><span className="bar borrow-bar" title={`Mượn: ${borrowCount}`} style={{ height: `${borrowCount ? Math.max((borrowCount / chartMax) * 100, 2) : 0}%`, display: borrowCount ? 'block' : 'none' }} /><span className="bar return-bar" title={`Trả: ${returnCount}`} style={{ height: `${returnCount ? Math.max((returnCount / chartMax) * 100, 2) : 0}%`, display: returnCount ? 'block' : 'none' }} /></div>;
                })}</div></div><div className="chart-x-labels">{monthlyBorrowCounts.map((_, index) => <span key={index}>T.{index + 1}</span>)}</div></div>
            </article>
            <article className="panel popular-panel"><div className="panel-heading"><div><h2>Được yêu thích</h2><p>Đầu sách mượn nhiều nhất</p></div><button className="more-button" type="button" aria-label="Xem thêm"><Icon name="dots" /></button></div>
                <div className="popular-list">{popularBooks.map((book) => <div className="popular-book" key={book.bookIsbn || `${book.title}-${book.author}`}><img src={`https://images.unsplash.com/${book.cover}?auto=format&fit=crop&w=120&q=80`} alt={`Bìa sách ${book.title}`} /><div><strong>{book.title}</strong><span>{book.author}</span></div><b>{book.count} <small>lượt</small></b></div>)}{popularBooks.length === 0 && <div className="empty-state">Chưa có lượt mượn sách.</div>}</div>
                <a href="#books" className="text-link">Xem toàn bộ kho sách <span>→</span></a>
            </article>
        </section>
        <section className="panel loans-panel"><div className="panel-heading loans-heading"><div><h2>Hoạt động mượn trả</h2><p>Theo dõi các phiếu mượn gần đây</p></div><button className="outline-button" type="button" onClick={() => setFilter('Tất cả')}>Tất cả phiếu <span>↗</span></button></div>
            <div className="table-toolbar"><div className="filter-tabs" role="group" aria-label="Lọc trạng thái phiếu mượn">{['Tất cả', 'Đang mượn', 'Quá hạn', 'Đã trả'].map((value) => <button type="button" key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value}{value === 'Quá hạn' && overdueLoans.length > 0 && <span className="tab-count">{overdueLoans.length}</span>}</button>)}</div><span className="results-count">{filteredLoans.length} phiếu</span></div>
            <div className="table-scroll"><table><thead><tr><th>ĐẦU SÁCH</th><th>ĐỘC GIẢ</th><th>NGÀY MƯỢN</th><th>HẠN TRẢ</th><th>TRẠNG THÁI</th><th aria-label="Thao tác" /></tr></thead><tbody>{filteredLoans.map((loan, index) => <tr key={`${loan.title}-${loan.reader}-${loan.borrowed}-${index}`}><td><div className="book-cell"><img src={`https://images.unsplash.com/${loan.cover}?auto=format&fit=crop&w=96&q=80`} alt="" /><span><strong>{loan.title}</strong><small>{loan.author}</small></span></div></td><td><div className="reader-cell"><span className={`reader-avatar avatar-${loan.color}`}>{loan.initials}</span>{loan.reader}</div></td><td>{loan.borrowed}</td><td className={loan.status === 'Quá hạn' ? 'overdue-date' : ''}>{loan.due}</td><td><span className={`status-pill ${loan.status === 'Quá hạn' ? 'status-overdue' : 'status-active'}`}><i />{loan.status}</span></td><td className="row-action-cell"><button className="row-more" type="button" aria-label={`Tùy chọn ${loan.title}`} aria-haspopup="menu" aria-expanded={activeMenu === loan} onClick={() => setActiveMenu(activeMenu === loan ? null : loan)}><Icon name="dots" size={18} /></button>{activeMenu === loan && <div className="row-action-menu" role="menu"><button type="button" role="menuitem" onClick={() => { setSelectedLoan(loan); setActiveMenu(null); }}>Xem chi tiết</button>{loan.status !== 'Đã trả' ? <button type="button" role="menuitem" onClick={() => { onReturnLoan(loan); setActiveMenu(null); }}>Đánh dấu đã trả</button> : <button className="menu-danger" type="button" role="menuitem" onClick={() => { if (window.confirm(`Xóa phiếu mượn "${loan.title}" của ${loan.reader}?`)) onDeleteLoan(loan); setActiveMenu(null); }}>Xóa phiếu</button>}</div>}</td></tr>)}</tbody></table>{filteredLoans.length === 0 && <div className="empty-state">Không tìm thấy phiếu mượn phù hợp.</div>}</div>
            <div className="table-footer"><span>Hiển thị <strong>{filteredLoans.length}</strong> trên <strong>{loans.length}</strong> phiếu mượn gần đây</span><a href="#activity">Xem tất cả hoạt động <span>→</span></a></div>
        </section>
        {selectedLoan && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedLoan(null); }}><section className="book-modal loan-details-modal" role="dialog" aria-modal="true" aria-labelledby="loan-details-title"><div className="modal-heading"><div><span className="modal-icon"><Icon name="repeat" /></span><h2 id="loan-details-title">Chi tiết phiếu mượn</h2><p>Thông tin lượt mượn sách.</p></div><button type="button" className="icon-button" aria-label="Đóng" onClick={() => setSelectedLoan(null)}><Icon name="close" /></button></div><dl className="loan-details-list"><div><dt>Đầu sách</dt><dd>{selectedLoan.title} — {selectedLoan.author}</dd></div><div><dt>Độc giả</dt><dd>{selectedLoan.reader}</dd></div><div><dt>Ngày mượn</dt><dd>{selectedLoan.borrowed}</dd></div><div><dt>Hạn trả</dt><dd>{selectedLoan.due}</dd></div><div><dt>Trạng thái</dt><dd>{selectedLoan.status}</dd></div></dl></section></div>}
    </>;
}

export default OverviewPage;