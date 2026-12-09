import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth';
import { useSecureSignUpForm, getMobileErrorMessage, SecureSignUpFormData } from '@/hooks/useSecureFormValidation';
import { useIsMobile } from '@/hooks/use-mobile';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SignUpFormSecureProps {
  onSuccess?: () => void;
}

export const SignUpFormSecure = ({ onSuccess }: SignUpFormSecureProps) => {
  const { signUp, loading: authLoading, user } = useAuth();
  const { toast } = useToast();
  const isAuthenticated = !!user;
  const [isLoading, setIsLoading] = useState(false);
  // Nov 30 2026: after sign-up, show a "check your email" screen with a resend button instead of
  // a toast that flipped the page to sign-in.
  const [sentTo, setSentTo] = useState<SecureSignUpFormData | null>(null);
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const isMobile = useIsMobile();
  
  const form = useSecureSignUpForm({
    enableMobileOptimizations: isMobile,
    enableRealTimeValidation: true,
    enableSecurityChecks: true
  });

  // Check if user is already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      onSuccess?.();
    }
  }, [isAuthenticated, user, onSuccess]);

  const handleSignUpFormSubmit = async (data: SecureSignUpFormData) => {
    setIsLoading(true);
    
    try {
      const result = await signUp(data.email, data.password, data.fullName);
      
      if (result.success) {
        if (result.needsEmailConfirmation) {
          setSentTo(data);
        }
        // Otherwise the account is ready and signed in; the auth page takes them back to their check.
      } else {
        toast({
          title: "Sign up failed",
          description: result.error || "Please check your information and try again.",
          variant: "destructive",
        });
      }
      
    } catch (error: any) {
      console.error('Sign up error:', error);
      toast({
        title: "Sign up failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentlyLoading = isLoading || authLoading;

  // Don't show signup form if user is already authenticated
  if (isAuthenticated && user) {
    return null;
  }

  const handleResend = async () => {
    if (!sentTo) return;
    setResendState('sending');
    const result = await signUp(sentTo.email, sentTo.password, sentTo.fullName);
    if (result.success && result.needsEmailConfirmation === false) return; // signed in
    setResendState(result.success ? 'sent' : 'idle');
    if (!result.success) {
      toast({ title: "Couldn't send it again", description: result.error, variant: 'destructive' });
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-4 text-center" role="status" aria-live="polite">
        <h2 className="text-xl font-semibold text-white">Check your email</h2>
        <p className="text-sm text-muted-foreground">
          We sent a link to <span className="font-medium text-white">{sentTo.email}</span>. Tap it to confirm your
          account, and you'll go straight back to your check, signed in.
        </p>
        <p className="text-xs text-muted-foreground">
          It usually arrives within a minute. If you don't see it, check your spam or promotions folder.
        </p>
        <Button
          type="button"
          onClick={handleResend}
          disabled={resendState === 'sending' || currentlyLoading}
          variant="outline"
          className="w-full"
        >
          {resendState === 'sending' ? 'Sending…' : resendState === 'sent' ? 'Sent again' : 'Send the email again'}
        </Button>
        <button
          type="button"
          onClick={() => { setSentTo(null); setResendState('idle'); }}
          className="text-xs text-primary hover:underline"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(handleSignUpFormSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="fullName" className="text-white">Full Name</Label>
        <Input
          {...form.register('fullName')}
          type="text"
          placeholder="Enter your full name"
          disabled={currentlyLoading}
          className="bg-gray-800 border-gray-600 text-white disabled:opacity-50"
        />
        {form.formState.errors.fullName && (
          <p className="text-red-400 text-sm mt-1">
            {getMobileErrorMessage(form.formState.errors.fullName.message || '', isMobile)}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="email" className="text-white">Email</Label>
        <Input
          {...form.register('email')}
          type="email"
          placeholder="Enter your email"
          disabled={currentlyLoading}
          className="bg-gray-800 border-gray-600 text-white disabled:opacity-50"
        />
        {form.formState.errors.email && (
          <p className="text-red-400 text-sm mt-1">
            {getMobileErrorMessage(form.formState.errors.email.message || '', isMobile)}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="password" className="text-white">Password</Label>
        <Input
          {...form.register('password')}
          type="password"
          placeholder="Create a password"
          disabled={currentlyLoading}
          className="bg-gray-800 border-gray-600 text-white disabled:opacity-50"
        />
        {form.formState.errors.password && (
          <p className="text-red-400 text-sm mt-1">
            {getMobileErrorMessage(form.formState.errors.password.message || '', isMobile)}
          </p>
        )}
        {form.passwordStrength && form.passwordStrength.score > 0 && (
          <div className="mt-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-foreground/80">Password Strength</span>
              <span className={cn('text-xs font-medium', form.passwordStrength.color)}>
                {form.passwordStrength.label}
              </span>
            </div>
            <Progress 
              value={form.passwordStrength.score} 
              className="h-2"
            />
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="confirmPassword" className="text-white">Confirm Password</Label>
        <Input
          {...form.register('confirmPassword')}
          type="password"
          placeholder="Confirm your password"
          disabled={currentlyLoading}
          className="bg-gray-800 border-gray-600 text-white disabled:opacity-50"
        />
        {form.formState.errors.confirmPassword && (
          <p className="text-red-400 text-sm mt-1">
            {getMobileErrorMessage(form.formState.errors.confirmPassword.message || '', isMobile)}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={currentlyLoading}
        className="w-full bg-sos-orange hover:bg-sos-orange/90 disabled:opacity-50"
      >
        {currentlyLoading ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>Creating Account...</span>
          </div>
        ) : (
          'Create Account'
        )}
      </Button>
    </form>
  );
};