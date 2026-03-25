import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ open }: { open: boolean }) {
  const { signIn, signUp, playAsGuest } = useAuth();

  const [signInForm, setSignInForm] = useState({ username: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({ username: '', password: '', confirm: '' });
  const [signInError, setSignInError] = useState('');
  const [signUpError, setSignUpError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');
    setLoading(true);
    try {
      await signIn(signInForm.username, signInForm.password);
      toast.success(`歡迎回來，${signInForm.username}！`);
    } catch (err: unknown) {
      setSignInError(err instanceof Error ? err.message : '登入失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    if (signUpForm.password !== signUpForm.confirm) {
      setSignUpError('兩次密碼輸入不一致');
      return;
    }
    setLoading(true);
    try {
      await signUp(signUpForm.username, signUpForm.password);
      toast.success(`帳號建立成功！歡迎，${signUpForm.username}！`);
    } catch (err: unknown) {
      setSignUpError(err instanceof Error ? err.message : '註冊失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} modal>
      <DialogContent
        className="sm:max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        hideCloseButton
      >
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">🏴‍☠️ 尋寶遊戲</DialogTitle>
          <p className="text-center text-sm text-muted-foreground">登入以儲存分數，或以訪客身份遊玩</p>
        </DialogHeader>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="w-full relative z-10" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <TabsTrigger value="signin">登入</TabsTrigger>
            <TabsTrigger value="signup">註冊</TabsTrigger>
            <TabsTrigger value="guest">訪客</TabsTrigger>
          </TabsList>

          {/* Sign In Tab */}
          <TabsContent value="signin">
            <form onSubmit={handleSignIn} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="signin-username">使用者名稱</Label>
                <Input
                  id="signin-username"
                  placeholder="請輸入使用者名稱"
                  value={signInForm.username}
                  onChange={(e) => setSignInForm((f) => ({ ...f, username: e.target.value }))}
                  disabled={loading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signin-password">密碼</Label>
                <Input
                  id="signin-password"
                  type="password"
                  placeholder="請輸入密碼"
                  value={signInForm.password}
                  onChange={(e) => setSignInForm((f) => ({ ...f, password: e.target.value }))}
                  disabled={loading}
                  required
                />
              </div>
              {signInError && (
                <p className="text-sm text-red-500">{signInError}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '登入中…' : '登入'}
              </Button>
            </form>
          </TabsContent>

          {/* Sign Up Tab */}
          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="signup-username">使用者名稱</Label>
                <Input
                  id="signup-username"
                  placeholder="請輸入使用者名稱（至少 3 個字元）"
                  value={signUpForm.username}
                  onChange={(e) => setSignUpForm((f) => ({ ...f, username: e.target.value }))}
                  disabled={loading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">密碼</Label>
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="請輸入密碼（至少 6 個字元）"
                  value={signUpForm.password}
                  onChange={(e) => setSignUpForm((f) => ({ ...f, password: e.target.value }))}
                  disabled={loading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-confirm">確認密碼</Label>
                <Input
                  id="signup-confirm"
                  type="password"
                  placeholder="請再次輸入密碼"
                  value={signUpForm.confirm}
                  onChange={(e) => setSignUpForm((f) => ({ ...f, confirm: e.target.value }))}
                  disabled={loading}
                  required
                />
              </div>
              {signUpError && (
                <p className="text-sm text-red-500">{signUpError}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '建立帳號中…' : '建立帳號'}
              </Button>
            </form>
          </TabsContent>

          {/* Guest Tab */}
          <TabsContent value="guest">
            <div className="pt-4 space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                不需帳號即可遊玩，但分數不會被儲存。
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={playAsGuest}
              >
                🎭 以訪客身份遊玩
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
