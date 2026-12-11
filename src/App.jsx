import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Icon from './components/Icon';
import OverviewPage from './pages/OverviewPage';
import BooksScreen from './pages/BooksPage';
import ReadersScreen from './pages/ReadersPage';
import CirculationScreen from './pages/CirculationPage';
import StatisticsScreen from './pages/StatisticsPage';
import AuthPage from './pages/AuthPage';
import { initialBooks, initialLoans, navItems, readers as initialReaders } from './data/libraryData';

const defaultLibrarian = {
  name: 'Huy',
  email: 'hdh24052007@gmail.com',
  password: 'Huyk58@12',
};

const bookCategories = ['Văn học', 'Tâm lý', 'Phát triển bản thân', 'Lịch sử', 'Khoa học', 'Thiếu nhi', 'Kinh tế', 'Kỹ năng', 'Khác'];

function loadStoredArray(key, fallback) {
  const savedValue = window.localStorage.getItem(key);
  if (savedValue === null) return fallback;

  const parsedValue = JSON.parse(savedValue);
  if (!Array.isArray(parsedValue)) {
    throw new Error(`Saved library data for "${key}" must be an array.`);
  }
  return parsedValue;
}

function currentPage() {
  return navItems.find((item) => item.href === window.location.hash)?.label || 'Tổng quan';
}

function App() {
  const [loans, setLoans] = useState(() => loadStoredArray('moc-library-loans', initialLoans));
  const [readers, setReaders] = useState(() => loadStoredArray('moc-library-readers', initialReaders));
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState(() => loadStoredArray('moc-library-books', initialBooks));
  const [filter, setFilter] = useState('Tất cả');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeNav, setActiveNav] = useState(currentPage);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookCategory, setBookCategory] = useState('Văn học');
  const [bookTotal, setBookTotal] = useState(1);
  const [librarians, setLibrarians] = useState(() => {
    const savedLibrarians = loadStoredArray('moc-library-librarians', []);
    return [defaultLibrarian, ...savedLibrarians.filter((account) => account.email !== defaultLibrarian.email)];
  });
  const [currentLibrarian, setCurrentLibrarian] = useState(null);

  useEffect(() => {
    window.localStorage.setItem('moc-library-loans', JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    window.localStorage.setItem('moc-library-books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    window.localStorage.setItem('moc-library-readers', JSON.stringify(readers));
  }, [readers]);

  useEffect(() => {
    window.localStorage.setItem('moc-library-librarians', JSON.stringify(librarians));
  }, [librarians]);

  useEffect(() => {
    const syncPage = () => setActiveNav(currentPage());
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);

  const filteredLoans = useMemo(() => loans.filter((loan) => {
    const matchesQuery = `${loan.title} ${loan.author} ${loan.reader}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === 'Tất cả' || loan.status === filter);
  }), [filter, loans, query]);
  const overdueLoanCount = loans.filter((loan) => loan.status === 'Quá hạn').length;

  const addBook = (event) => {
    event.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim() || !bookCategory || !Number.isInteger(bookTotal) || bookTotal < 1) return;
    setBooks((current) => [{
      title: bookTitle.trim(), author: bookAuthor.trim(), cover: 'photo-1519682337058-a94d519337bc',
      category: bookCategory, isbn: `Library-${Date.now()}`, total: bookTotal, available: bookTotal,
    }, ...current]);
    setBookTitle('');
    setBookAuthor('');
    setBookCategory('Văn học');
    setBookTotal(1);
    setIsModalOpen(false);
  };

  const updateBook = (updatedBook) => {
    setBooks((current) => current.map((book) => book.isbn === updatedBook.isbn ? { ...book, ...updatedBook } : book));
  };

  const updateReader = (updatedReader) => {
    setReaders((current) => current.map((reader) => reader.code === updatedReader.code ? { ...reader, ...updatedReader } : reader));
  };

  const toggleReaderStatus = (code) => {
    setReaders((current) => current.map((reader) => reader.code === code
      ? { ...reader, status: reader.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động' }
      : reader));
  };

  const canDeleteBook = (book) => !loans.some((loan) => loan.status !== 'Đã trả'
    && (loan.bookIsbn === book.isbn || (!loan.bookIsbn && loan.title === book.title && loan.author === book.author)));

  const canDeleteReader = (reader) => !loans.some((loan) => loan.status !== 'Đã trả'
    && (loan.readerCode === reader.code || (!loan.readerCode && loan.reader === reader.name)));

  const deleteBook = (isbn) => {
    setBooks((current) => current.filter((book) => book.isbn !== isbn));
  };

  const deleteReader = (code) => {
    setReaders((current) => current.filter((reader) => reader.code !== code));
  };

  const addLoan = ({ bookIsbn, readerCode, dueDate }) => {
    const book = books.find((item) => item.isbn === bookIsbn);
    const reader = readers.find((item) => item.code === readerCode);
    if (!book || !reader || book.available < 1) return;

    const dateFormatter = new Intl.DateTimeFormat('vi-VN');
    setBooks((current) => current.map((item) => item.isbn === bookIsbn ? { ...item, available: item.available - 1 } : item));
    setLoans((current) => [{
      bookIsbn,
      readerCode,
      title: book.title,
      author: book.author,
      cover: book.cover,
      reader: reader.name,
      initials: reader.initials,
      color: reader.color,
      borrowed: dateFormatter.format(new Date()),
      due: dateFormatter.format(new Date(`${dueDate}T00:00:00`)),
      status: 'Đang mượn',
    }, ...current]);
    setFilter('Tất cả');
  };

  const returnLoan = (loanToReturn) => {
    const loan = loans.find((item) => item === loanToReturn);
    if (!loan || loan.status === 'Đã trả') return;

    const book = books.find((item) => item.isbn === loan.bookIsbn)
      || books.find((item) => item.title === loan.title && item.author === loan.author);
    if (!book) return;

    const returnedAt = new Intl.DateTimeFormat('vi-VN').format(new Date());
    setLoans((current) => current.map((item) => item === loan
      ? { ...item, bookIsbn: book.isbn, returnedAt, status: 'Đã trả' }
      : item));
    setBooks((current) => current.map((item) => item.isbn === book.isbn
      ? { ...item, available: Math.min(item.total, item.available + 1) }
      : item));
  };

  const deleteLoan = (loanToDelete) => {
    if (loanToDelete.status !== 'Đã trả') return;
    setLoans((current) => current.filter((loan) => loan !== loanToDelete));
  };

  const loginLibrarian = ({ email, password }) => {
    const librarian = librarians.find((account) => account.email === email && account.password === password);
    if (!librarian) return false;
    setCurrentLibrarian(librarian);
    setActiveNav('Tổng quan');
    window.location.hash = '#overview';
    return true;
  };

  const registerLibrarian = ({ name, email, password }) => {
    if (librarians.some((account) => account.email === email)) return false;
    const librarian = { name, email, password };
    setLibrarians((current) => [...current, librarian]);
    setCurrentLibrarian(librarian);
    setActiveNav('Tổng quan');
    window.location.hash = '#overview';
    return true;
  };

  if (!currentLibrarian) {
    return <AuthPage onLogin={loginLibrarian} onRegister={registerLibrarian} />;
  }

  const librarianInitials = currentLibrarian.name.split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase();

  return (
    <div className="app-shell" id="overview">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Trang chủ Library">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">Library</span>
        </a>
        <div className="workspace-label">KHÔNG GIAN CỦA BẠN</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className={`nav-link ${activeNav === item.label ? 'active' : ''}`} aria-current={activeNav === item.label ? 'page' : undefined}>
              <Icon name={item.icon} /><span>{item.label}</span>
              {item.label === 'Mượn & trả' && overdueLoanCount > 0 && <span className="nav-count">{overdueLoanCount}</span>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="note-spark">✳</span><p>“Một căn phòng không có sách giống như một cơ thể không có linh hồn.”</p><small>— Cicero</small></div>
          <button className="profile-button" type="button" aria-label="Đăng xuất" title="Đăng xuất" onClick={() => setCurrentLibrarian(null)}><span className="profile-avatar">{librarianInitials}</span><span className="profile-copy"><strong>{currentLibrarian.name}</strong><small>Quản thủ thư viện</small></span><Icon name="dots" size={18} /></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Thư viện <span>/</span> <strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <label className="search-box"><Icon name="search" size={18} /><input aria-label="Tìm sách, độc giả" placeholder="Tìm sách, độc giả..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" type="button" aria-label="Thông báo"><Icon name="bell" /><i /></button>
            <span className="top-avatar">{librarianInitials}</span>
          </div>
        </header>

        <div className="page-content">
          {activeNav === 'Tổng quan' && <OverviewPage books={books} readers={readers} loans={loans} filteredLoans={filteredLoans} filter={filter} setFilter={setFilter} currentLibrarian={currentLibrarian} onAddBook={() => setIsModalOpen(true)} onReturnLoan={returnLoan} onDeleteLoan={deleteLoan} />}
          {activeNav === 'Kho sách' && <BooksScreen books={books} query={query} onAddBook={() => setIsModalOpen(true)} onEditBook={updateBook} onDeleteBook={deleteBook} canDeleteBook={canDeleteBook} />}
          {activeNav === 'Độc giả' && <ReadersScreen readers={readers} loans={loans} query={query} onAddReader={(reader) => setReaders((current) => [reader, ...current])} onEditReader={updateReader} onToggleReaderStatus={toggleReaderStatus} onDeleteReader={deleteReader} canDeleteReader={canDeleteReader} />}
          {activeNav === 'Mượn & trả' && <CirculationScreen loans={loans} books={books} readers={readers} query={query} filter={filter} setFilter={setFilter} onCreateLoan={addLoan} onReturnLoan={returnLoan} />}
          {activeNav === 'Thống kê' && <StatisticsScreen books={books} loans={loans} readers={readers} />}
          <footer className="page-footer"><span>© 2026 Library</span><span>Nuôi dưỡng những tâm hồn ham đọc <i>✳</i></span></footer>
        </div>
      </main>

      {isModalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}><section className="book-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="modal-icon"><Icon name="book" /></span><h2 id="modal-title">Thêm đầu sách</h2><p>Bổ sung một cuốn sách vào kho thư viện.</p></div><button type="button" className="icon-button" aria-label="Đóng" onClick={() => setIsModalOpen(false)}><Icon name="close" /></button></div><form onSubmit={addBook}><label>Tên sách<input autoFocus value={bookTitle} onChange={(event) => setBookTitle(event.target.value)} placeholder="Ví dụ: Vừa nhắm mắt vừa mở cửa sổ" required /></label><label>Tác giả<input value={bookAuthor} onChange={(event) => setBookAuthor(event.target.value)} placeholder="Tên tác giả" required /></label><label>Thể loại<select value={bookCategory} onChange={(event) => setBookCategory(event.target.value)}>{bookCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label>Tổng số bản<input type="number" min="1" step="1" value={bookTotal} onChange={(event) => setBookTotal(Number(event.target.value))} required /></label><div className="modal-actions"><button className="cancel-button" type="button" onClick={() => setIsModalOpen(false)}>Hủy</button><button className="primary-button" type="submit"><Icon name="plus" size={17} /> Thêm vào kho</button></div></form></section></div>}
    </div>
  );
}

export default App;
