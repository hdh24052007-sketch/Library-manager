export const navItems = [
    { label: 'Tổng quan', icon: 'grid', href: '#overview' },
    { label: 'Kho sách', icon: 'book', href: '#books' },
    { label: 'Độc giả', icon: 'users', href: '#members' },
    { label: 'Mượn & trả', icon: 'repeat', href: '#activity' },
    { label: 'Thống kê', icon: 'chart', href: '#statistics' },
];

export const initialLoans = [
    { bookIsbn: '978-604-1-19832-4', readerCode: 'DG-0248', title: 'Nhà giả kim', author: 'Paulo Coelho', cover: 'photo-1544947950-fa07a98d237f', reader: 'Nguyễn Minh Anh', initials: 'MA', color: 'mint', borrowed: '08/10/2026', due: '15/10/2026', status: 'Đang mượn' },
    { bookIsbn: '978-604-1-20562-7', readerCode: 'DG-0316', title: 'Rừng Na Uy', author: 'Haruki Murakami', cover: 'photo-1543002588-bfa74002ed7e', reader: 'Trần Gia Huy', initials: 'GH', color: 'peach', borrowed: '05/10/2026', due: '12/10/2026', status: 'Quá hạn' },
    { bookIsbn: '978-604-1-17208-1', readerCode: 'DG-0182', title: 'Đi tìm lẽ sống', author: 'Viktor E. Frankl', cover: 'photo-1512820790803-83ca734da794', reader: 'Lê Khánh Linh', initials: 'KL', color: 'lilac', borrowed: '10/10/2026', due: '17/10/2026', status: 'Đang mượn' },
    { bookIsbn: '978-604-1-18475-7', readerCode: 'DG-0405', title: 'Một thoáng ta rực rỡ ở nhân gian', author: 'Ocean Vuong', cover: 'photo-1541961017774-22349e4a1262', reader: 'Phạm Đức Long', initials: 'ĐL', color: 'yellow', borrowed: '02/10/2026', due: '09/10/2026', status: 'Quá hạn' },
];

export const initialBooks = [
    { title: 'Nhà giả kim', author: 'Paulo Coelho', cover: 'photo-1544947950-fa07a98d237f', category: 'Văn học', isbn: '978-604-1-19832-4', total: 18, available: 12 },
    { title: 'Rừng Na Uy', author: 'Haruki Murakami', cover: 'photo-1543002588-bfa74002ed7e', category: 'Văn học', isbn: '978-604-1-20562-7', total: 12, available: 4 },
    { title: 'Đi tìm lẽ sống', author: 'Viktor E. Frankl', cover: 'photo-1512820790803-83ca734da794', category: 'Tâm lý', isbn: '978-604-1-17208-1', total: 15, available: 9 },
    { title: 'Một thoáng ta rực rỡ ở nhân gian', author: 'Ocean Vuong', cover: 'photo-1541961017774-22349e4a1262', category: 'Văn học', isbn: '978-604-1-18475-7', total: 10, available: 3 },
    { title: 'Tuổi trẻ đáng giá bao nhiêu', author: 'Rosie Nguyễn', cover: 'photo-1519682337058-a94d519337bc', category: 'Phát triển bản thân', isbn: '978-604-1-10236-3', total: 24, available: 17 },
    { title: 'Sapiens: Lược sử loài người', author: 'Yuval Noah Harari', cover: 'photo-1507842217343-583bb7270b66', category: 'Lịch sử', isbn: '978-604-1-09887-3', total: 14, available: 8 },
];

export const readers = [
    { name: 'Nguyễn Minh Anh', initials: 'MA', code: 'DG-0248', email: 'minhanh.nguyen@email.com', joined: '12/03/2025', borrowed: 3, status: 'Hoạt động', color: 'mint' },
    { name: 'Trần Gia Huy', initials: 'GH', code: 'DG-0316', email: 'giahuy.tran@email.com', joined: '08/06/2025', borrowed: 2, status: 'Hoạt động', color: 'peach' },
    { name: 'Lê Khánh Linh', initials: 'KL', code: 'DG-0182', email: 'khanhlinh.le@email.com', joined: '21/11/2024', borrowed: 1, status: 'Hoạt động', color: 'lilac' },
    { name: 'Phạm Đức Long', initials: 'ĐL', code: 'DG-0405', email: 'duclong.pham@email.com', joined: '17/01/2026', borrowed: 0, status: 'Tạm khóa', color: 'yellow' },
    { name: 'Hoàng Mai Chi', initials: 'MC', code: 'DG-0351', email: 'maichi.hoang@email.com', joined: '03/09/2025', borrowed: 2, status: 'Hoạt động', color: 'mint' },
];

export const chartValues = [34, 49, 41, 66, 53, 74, 58, 83, 65, 92, 71, 86];