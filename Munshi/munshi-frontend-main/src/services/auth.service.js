import { supabase } from "../configs/supabase.config";
import { frontendUrl } from "../env.exports";


// Google Authentication
export const loginWithGoogle = async () => {
    try {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: frontendUrl,
            },
        });
    } catch (error) {
        console.error('Google Login Error:', error.message);
    }
};

// Logout
export const logout = async () => {
    try {
        await supabase.auth.signOut();
    } catch (error) {
        console.error('Logout Error:', error.message);
    }
};

// Get Current User
export const getUser = async () => {
    try {
        const {
            data: { user },
            error,
        } = await supabase.auth.getUser();

        if (error || !user) return null;

        // Keep compatibility with previous Appwrite shaped object.
        return {
            ...user,
            $id: user.id,
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || "User",
        };
    } catch (error) {
        console.error('Get User Error:', error.message);
        return null;
    }
};
