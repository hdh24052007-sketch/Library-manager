import { useState } from 'react';
import Icon from '../components/Icon';
import PageHeading from '../components/PageHeading';

function BooksPage({ books, query, onAddBook, onEditBook, onDeleteBook, canDeleteBook }) {
    const [category, setCategory] = useState('Tất cả');
    const [editingBook, setEditingBook] = useState(null);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [bookCategory, setBookCategory] = useState('');
    const [totalCopies, setTotalCopies] = useState('1');
    const [editError, setEditError] = useState('');
    const categories = ['Tất cả', ...new Set(books.map((book) => book.category))];
    const visibleBooks = books.filter((book) => `${book.title} ${book.author} ${book.isbn}`.toLowerCase().includes(query.toLowerCase()) && (category === 'Tất cả' || book.category === category));

    const openEditBook = (book) => {
        setEditingBook(book);
        setTitle(book.title);
        setAuthor(book.author);
        setBookCategory(book.category);
        setTotalCopies(String(book.total));
        setEditError('');
    };

    const saveBook = (event) => {
        event.preventDefault();
        const nextTitle = title.trim();
        const nextAuthor = author.trim();
        if (!editingBook || !nextTitle || !nextAuthor || !bookCategory) return;
        const nextTotal = Number(totalCopies);
        const borrowedCopies = editingBook.total - editingBook.available;
        if (!Number.isInteger(nextTotal) || nextTotal < 1) {
            setEditError('Tổng số bản phải là số nguyên lớn hơn 0.');
            return;
        }
        if (nextTotal < borrowedCopies) {
            setEditError(`Không thể giảm thấp hơn ${borrowedCopies} bản đang được mượn.`);
            return;
        }
        onEditBook({
            ...editingBook,
            title: nextTitle,
            author: nextAuthor,
            category: bookCategory,
            total: nextTotal,
            available: nextTotal - borrowedCopies,
        });
        setEditingBook(null);
        setEditError('');
    };

    return <section className="page-view">
        <PageHeading eyebrow="DANH MỤC THƯ VIỆN" title="Kho sách" description={`${books.length} đầu sách đang được quản lý trong thư viện.`} action={<button className="primary-button" type="button" onClick={onAddBook}><Icon name="plus" size={18} /> Thêm đầu sách</button>} />
        <div className="page-summary-strip"><div><span>Đầu sách</span><strong>{books.length.toLocaleString('vi-VN')}</strong></div><div><span>Tổng số bản</span><strong>{books.reduce((sum, book) => sum + book.total, 0).toLocaleString('vi-VN')}</strong></div><div><span>Có thể cho mượn</span><strong>{books.reduce((sum, book) => sum + book.available, 0).toLocaleString('vi-VN')}</strong></div></div>
        <section className="panel data-panel"><div className="panel-heading"><div><h2>Danh mục đầu sách</h2><p>Tìm kiếm và quản lý sách trong kho</p></div><span className="results-count">{visibleBooks.length} kết quả</span></div>
            <div className="table-toolbar"><div className="filter-tabs" role="group" aria-label="Lọc thể loại sách">{categories.map((value) => <button type="button" key={value} className={category === value ? 'selected' : ''} onClick={() => setCategory(value)}>{value}</button>)}</div></div>
            <div className="table-scroll"><table><thead><tr><th>ĐẦU SÁCH</th><th>MÃ ISBN</th><th>THỂ LOẠI</th><th>TỔNG BẢN</th><th>CÓ SẴN</th><th>THAO TÁC</th></tr></thead><tbody>{visibleBooks.map((book) => <tr key={book.isbn}><td><div className="book-cell"><img src={`https://images.unsplash.com/${book.cover}?auto=format&fit=crop&w=96&q=80`} alt="" /><span><strong>{book.title}</strong><small>{book.author}</small></span></div></td><td>{book.isbn}</td><td><span className="category-label">{book.category}</span></td><td>{book.total}</td><td><strong className="stock-value">{book.available}</strong></td><td><div className="row-actions"><button className="row-action-button" type="button" onClick={() => openEditBook(book)}>Sửa</button><button className="row-action-button row-action-danger" type="button" aria-label={`Xóa sách ${book.title}`} title={canDeleteBook(book) ? `Xóa sách ${book.title}` : 'Không thể xóa sách đang được mượn.'} disabled={!canDeleteBook(book)} onClick={() => { if (window.confirm(`Xóa sách "${book.title}" khỏi kho?`)) onDeleteBook(book.isbn); }}>Xóa</button></div></td></tr>)}</tbody></table>{visibleBooks.length === 0 && <div className="empty-state">Không tìm thấy đầu sách phù hợp.</div>}</div>
        </section>
        {editingBook && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingBook(null); }}><section className="book-modal" role="dialog" aria-modal="true" aria-labelledby="edit-book-title"><div className="modal-heading"><div><span className="modal-icon"><Icon name="book" /></span><h2 id="edit-book-title">Chỉnh sửa đầu sách</h2><p>Cập nhật thông tin đầu sách trong kho.</p></div><button type="button" className="icon-button" aria-label="Đóng" onClick={() => setEditingBook(null)}><Icon name="close" /></button></div><form onSubmit={saveBook}><label>Tên sách<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} required /></label><label>Tác giả<input value={author} onChange={(event) => setAuthor(event.target.value)} required /></label><label>Thể loại<select value={bookCategory} onChange={(event) => setBookCategory(event.target.value)}>{categories.filter((value) => value !== 'Tất cả').map((value) => <option key={value} value={value}>{value}</option>)}</select></label><label>Tổng số bản<input type="number" min="1" step="1" value={totalCopies} onChange={(event) => { setTotalCopies(event.target.value); setEditError(''); }} required /></label><p className="stock-hint">Đang mượn: {editingBook.total - editingBook.available} bản</p>{editError && <p className="auth-error" role="alert">{editError}</p>}<div className="modal-actions"><button className="cancel-button" type="button" onClick={() => setEditingBook(null)}>Hủy</button><button className="primary-button" type="submit">Lưu thay đổi</button></div></form></section></div>}
    </section>;
}

export default BooksPage;