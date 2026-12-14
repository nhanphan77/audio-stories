import { createSignal, Show } from 'solid-js';
import { X, Mail, Lock, User as UserIcon } from 'lucide-solid';
import { signInWithEmail, signUpWithEmail, signInWithGoogle } from '../store/authStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

function getFriendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code;
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email hoặc mật khẩu chưa chính xác.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký. Vui lòng chuyển sang đăng nhập.';
    case 'auth/invalid-email':
      return 'Địa chỉ email không hợp lệ.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu. Vui lòng nhập tối thiểu 6 ký tự.';
    case 'auth/too-many-requests':
      return 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.';
    case 'auth/network-request-failed':
      return 'Không thể kết nối mạng. Vui lòng kiểm tra kết nối của bạn.';
    case 'auth/popup-closed-by-user':
      return 'Bạn đã đóng cửa sổ đăng nhập Google.';
    default:
      return 'Đăng nhập chưa thành công. Vui lòng thử lại sau.';
  }
}

export default function AuthModal(props: Props) {
  const [mode, setMode] = createSignal<'login' | 'register'>('login');
  const [fullName, setFullName] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode() === 'login') {
        await signInWithEmail(email(), password());
      } else {
        await signUpWithEmail(email(), password(), fullName());
      }
      props.onClose();
    } catch (err: unknown) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      await signInWithGoogle();
      props.onClose();
    } catch (err: unknown) {
      setError(getFriendlyError(err));
    }
  };

  return (
    <Show when={props.open}>
      <div
        class="fixed inset-0 z-50 bg-blue-950/45 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={props.onClose}
      >
        <div
          class="bg-white border border-blue-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={props.onClose}
            class="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>

          <h2 class="text-xl font-bold text-slate-900">
            {mode() === 'login' ? 'Đăng nhập Mặc Hà Audio' : 'Tạo tài khoản mới'}
          </h2>
          <p class="text-sm text-slate-500 mt-1">
            Lưu và tiếp tục nghe truyện yêu thích trên mọi thiết bị của bạn.
          </p>

          <button
            type="button"
            onClick={handleGoogle}
            class="mt-5 w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-blue-50/60 text-sm font-medium text-slate-700 transition cursor-pointer shadow-sm"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Tiếp tục với Google
          </button>

          <div class="relative my-5">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-slate-200" />
            </div>
            <div class="relative flex justify-center text-xs">
              <span class="bg-white px-3 text-slate-400">hoặc dùng email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} class="space-y-3.5">
            <Show when={mode() === 'register'}>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Tên hiển thị</label>
                <div class="relative">
                  <UserIcon class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName()}
                    onInput={(e) => setFullName(e.currentTarget.value)}
                    placeholder="Nhập tên của bạn"
                    class="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>
            </Show>

            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <div class="relative">
                <Mail class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  placeholder="Nhập địa chỉ email"
                  class="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">Mật khẩu</label>
              <div class="relative">
                <Lock class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  class="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <Show when={error()}>
              <p class="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {error()}
              </p>
            </Show>

            <button
              type="submit"
              disabled={loading()}
              class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              {loading()
                ? 'Đang xử lý...'
                : mode() === 'login'
                  ? 'Đăng nhập'
                  : 'Đăng ký'}
            </button>
          </form>

          <p class="text-center text-xs text-slate-500 mt-4">
            {mode() === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode() === 'login' ? 'register' : 'login');
                setError('');
              }}
              class="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              {mode() === 'login' ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </Show>
  );
}