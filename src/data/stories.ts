export interface Chapter {
  id: string;
  number: number;
  title: string;
  duration: string;
  audioUrl: string;
}

export interface Story {
  id: string;
  title: string;
  author: string;
  narrator: string;
  genre: string;
  status: 'Full' | 'Đang ra';
  views: string;
  cover: string;
  description: string;
  chapters: Chapter[];
}

export const GENRES = [
  'Tất cả',
  'Ngôn Tình',
  'Tiên Hiệp',
  'Huyền Huyễn',
  'Đô Thị',
  'Mạt Thế',
  'Xuyên Không',
];

// Audio mẫu công khai để test ngay trình phát
const SAMPLE_AUDIO_1 = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
const SAMPLE_AUDIO_2 = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';

export const STORIES: Story[] = [
  {
    id: 'mua-xuan-cua-em',
    title: 'Mùa Xuân Của Em',
    author: 'Thu Thu',
    narrator: 'MC Ngọc Ánh',
    genre: 'Ngôn Tình',
    status: 'Full',
    views: '22.7K',
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80',
    description: 'Câu chuyện nhẹ nhàng, ấm áp về sự chữa lành sau những tổn thương tuổi trẻ.',
    chapters: [
      { id: 'c1', number: 1, title: 'Chương 1: Ngày gặp lại', duration: '18:20', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'c2', number: 2, title: 'Chương 2: Cơn mưa đầu hạ', duration: '21:05', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'c3', number: 3, title: 'Chương 3: Lời hứa năm cũ', duration: '19:45', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'kiem-lai-tien-gioi',
    title: 'Kiếm Lai Tiên Giới',
    author: 'Phong Hỏa',
    narrator: 'MC Đình Duy',
    genre: 'Tiên Hiệp',
    status: 'Đang ra',
    views: '45.2K',
    cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80',
    description: 'Thiếu niên xuất thân bình phàm từng bước lĩnh ngộ kiếm đạo, nghịch thiên cải mệnh.',
    chapters: [
      { id: 'k1', number: 1, title: 'Chương 1: Khởi nguồn kiếm ý', duration: '24:10', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'k2', number: 2, title: 'Chương 2: Bí cảnh Thanh Vân', duration: '26:30', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'mat-the-trung-sinh',
    title: 'Mạt Thế Trùng Sinh: Ta Có Không Gian',
    author: 'Bắc Cực Tinh',
    narrator: 'MC Minh Quân',
    genre: 'Mạt Thế',
    status: 'Full',
    views: '34.5K',
    cover: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=400&q=80',
    description: 'Sống lại trước ngày tận thế 3 tháng, tích trữ vật tư và bảo vệ những người thân yêu.',
    chapters: [
      { id: 'm1', number: 1, title: 'Chương 1: Trở về 90 ngày trước', duration: '20:15', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'm2', number: 2, title: 'Chương 2: Kích hoạt không gian', duration: '22:40', audioUrl: SAMPLE_AUDIO_2 },
    ],
  },
  {
    id: 'xuyen-khong-vuong-phi',
    title: 'Sau Khi Hòa Ly Với Vương Gia',
    author: 'Nguyệt Hạ',
    narrator: 'MC Bảo Trâm',
    genre: 'Xuyên Không',
    status: 'Đang ra',
    views: '19.6K',
    cover: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80',
    description: 'Xuyên không thành vương phi bị thất sủng, nàng dứt khoát ký giấy hòa ly mở tiệm y quán.',
    chapters: [
      { id: 'x1', number: 1, title: 'Chương 1: Tờ giấy hòa ly', duration: '17:50', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'x2', number: 2, title: 'Chương 2: Y quán phố Đông', duration: '20:00', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
];