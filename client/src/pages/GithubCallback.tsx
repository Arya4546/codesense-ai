import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Loader } from '../components/ui/Loader';
import { FaGithub } from 'react-icons/fa6';

export function GithubCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);

  useEffect(() => {
    const code = searchParams.get('code');

    if (code) {
      const handleGithubAuth = async () => {
        try {
          const response = await api.get(`/github/callback?code=${code}`);
          
          if (response.data) {
            // Flow: Unified Login/Signup
            if (response.data.token) {
              login(response.data.user, response.data.token);
              localStorage.setItem('codesense-token', response.data.token);
              if (response.data.accessToken) {
                localStorage.setItem('githubToken', response.data.accessToken);
              }
            }
            
            navigate('/repositories?linked=true');
          }
        } catch (error) {
          console.error('GitHub authentication failed:', error);
          navigate('/login?error=github_failed');
        }
      };
      
      handleGithubAuth();
    }
  }, [searchParams, navigate, login]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="text-center">
        <div className="mb-8 flex justify-center">
           <div className="h-16 w-16 bg-muted/20 flex items-center justify-center border border-border/40 animate-pulse">
              <FaGithub className="h-8 w-8 text-primary" />
           </div>
        </div>
        <h2 className="text-xl font-bold tracking-tight mb-2 uppercase tracking-widest">Connecting Identity</h2>
        <p className="text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-bold opacity-60">Handshaking with GitHub</p>
        <div className="mt-8 flex justify-center">
          <Loader size="lg" />
        </div>
      </div>
    </div>
  );
}
