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
  rating: number;
  year: number;
  featured?: boolean;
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

const SAMPLE_AUDIO_1 = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
const SAMPLE_AUDIO_2 = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';

export const STORIES: Story[] = [
  {
    id: 'kiem-lai-tien-gioi',
    title: 'Kiếm Lai Tiên Giới',
    author: 'Phong Hỏa',
    narrator: 'MC Đình Duy',
    genre: 'Tiên Hiệp',
    status: 'Đang ra',
    views: '145.2K',
    rating: 4.9,
    year: 2026,
    featured: true,
    cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80',
    description:
      'Thiếu niên xuất thân bình phàm giữa chốn sơn thôn từng bước lĩnh ngộ kiếm đạo tối thượng, phá vỡ thiên mệnh và viết nên truyền kỳ giữa Cửu Châu.',
    chapters: [
      { id: 'k1', number: 1, title: 'Chương 1: Khởi nguồn kiếm ý', duration: '24:10', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'k2', number: 2, title: 'Chương 2: Bí cảnh Thanh Vân', duration: '26:30', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'k3', number: 3, title: 'Chương 3: Một kiếm khai thiên', duration: '25:15', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'k4', number: 4, title: 'Chương 4: Đại hội tông môn', duration: '22:45', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'mua-xuan-cua-em',
    title: 'Mùa Xuân Của Em',
    author: 'Thu Thu',
    narrator: 'MC Ngọc Ánh',
    genre: 'Ngôn Tình',
    status: 'Full',
    views: '92.7K',
    rating: 4.8,
    year: 2025,
    featured: true,
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80',
    description:
      'Câu chuyện nhẹ nhàng, ấm áp về sự chữa lành sau những tổn thương tuổi trẻ. Giữa thành phố đầy mưa, hai tâm hồn cô đơn tìm thấy mùa xuân của riêng mình.',
    chapters: [
      { id: 'c1', number: 1, title: 'Chương 1: Ngày gặp lại', duration: '18:20', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'c2', number: 2, title: 'Chương 2: Cơn mưa đầu hạ', duration: '21:05', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'c3', number: 3, title: 'Chương 3: Lời hứa năm cũ', duration: '19:45', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'mat-the-trung-sinh',
    title: 'Mạt Thế Trùng Sinh: Ta Có Không Gian',
    author: 'Bắc Cực Tinh',
    narrator: 'MC Minh Quân',
    genre: 'Mạt Thế',
    status: 'Full',
    views: '84.5K',
    rating: 4.9,
    year: 2026,
    featured: true,
    cover: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=600&q=80',
    description:
      'Sống lại trước ngày tận thế 90 ngày, thức tỉnh không gian vô hạn, tích trữ vật tư và xây dựng căn cứ bất khả xâm phạm giữa biển tang thi.',
    chapters: [
      { id: 'm1', number: 1, title: 'Chương 1: Trở về 90 ngày trước', duration: '20:15', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'm2', number: 2, title: 'Chương 2: Kích hoạt không gian', duration: '22:40', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'm3', number: 3, title: 'Chương 3: Đêm đầu tận thế', duration: '23:10', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'xuyen-khong-vuong-phi',
    title: 'Sau Khi Hòa Ly Với Vương Gia',
    author: 'Nguyệt Hạ',
    narrator: 'MC Bảo Trâm',
    genre: 'Xuyên Không',
    status: 'Đang ra',
    views: '69.6K',
    rating: 4.7,
    year: 2025,
    cover: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
    description:
      'Xuyên không thành vương phi bị thất sủng, nàng dứt khoát ký giấy hòa ly, mở tiệm y quán nức tiếng kinh thành khiến người cũ hối hận không kịp.',
    chapters: [
      { id: 'x1', number: 1, title: 'Chương 1: Tờ giấy hòa ly', duration: '17:50', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'x2', number: 2, title: 'Chương 2: Y quán phố Đông', duration: '20:00', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
  {
    id: 'than-de-huyen-huyen',
    title: 'Vạn Cổ Thần Đế',
    author: 'Phi Thiên Ngư',
    narrator: 'MC Hoàng Nam',
    genre: 'Huyền Huyễn',
    status: 'Đang ra',
    views: '112.4K',
    rating: 4.9,
    year: 2026,
    cover: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&q=80',
    description:
      'Tám trăm năm trước bị người yêu sát hại, tám trăm năm sau trùng sinh trong thân xác hoàng tử phế vật, bước lên con đường đoạt lại thần vị.',
    chapters: [
      { id: 'v1', number: 1, title: 'Chương 1: Tám trăm năm sau', duration: '23:00', audioUrl: SAMPLE_AUDIO_1 },
      { id: 'v2', number: 2, title: 'Chương 2: Thần ấn thức tỉnh', duration: '21:30', audioUrl: SAMPLE_AUDIO_2 },
    ],
  },
  {
    id: 'do-thi-sieu-cap',
    title: 'Đô Thị Cực Phẩm Y Thần',
    author: 'Lạc Thư',
    narrator: 'MC Tuấn Anh',
    genre: 'Đô Thị',
    status: 'Full',
    views: '58.1K',
    rating: 4.6,
    year: 2024,
    cover: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=80',
    description:
      'Truyền nhân y võ cổ đại xuống núi bước vào phồn hoa đô thị, một tay cứu người, một tay trừng trị kẻ ác.',
    chapters: [
      { id: 'd1', number: 1, title: 'Chương 1: Xuống núi', duration: '19:20', audioUrl: SAMPLE_AUDIO_2 },
      { id: 'd2', number: 2, title: 'Chương 2: Ca phẫu thuật kỳ diệu', duration: '20:50', audioUrl: SAMPLE_AUDIO_1 },
    ],
  },
];