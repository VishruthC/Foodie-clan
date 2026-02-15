import { User, UserRole } from '../types';
import { auth, db } from './firebaseConfig';

// Helper to generate a consistent email from USN
const generateEmail = (usn: string) => `${usn.trim().toUpperCase()}@foodieclan.app`;

/**
 * Authenticates a student using Firebase Auth.
 * Uses USN as Email prefix and DOB as password.
 */
export const authenticateStudent = async (usn: string, dob: string): Promise<User> => {
  try {
    const email = generateEmail(usn);
    // Use auth instance method instead of modular function (v8 syntax)
    const userCredential = await auth.signInWithEmailAndPassword(email, dob);
    const firebaseUser = userCredential.user;

    if (!firebaseUser) throw new Error("User not found");

    // Fetch additional user details (like Name) from Firestore
    // Use chained methods for v8 syntax
    const userDoc = await db.collection("users").doc(firebaseUser.uid).get();

    let userName = firebaseUser.displayName || "Student";
    
    // In v8/compat, .exists is a property, not a function
    if (userDoc.exists) {
      const data = userDoc.data();
      userName = data?.name || userName;
    }

    return {
      id: firebaseUser.uid,
      name: userName,
      role: UserRole.STUDENT,
      usn: usn.toUpperCase()
    };
  } catch (error: any) {
    console.error("Login Error:", error);
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      throw new Error("Invalid USN or Date of Birth (DD/MM/YYYY)");
    }
    throw new Error(error.message || "Login failed");
  }
};

/**
 * Registers a new student using Firebase Auth.
 * Stores extra details in Firestore.
 */
export const registerStudent = async (name: string, usn: string, dob: string): Promise<User> => {
  try {
    const email = generateEmail(usn);
    
    // Create Auth User
    const userCredential = await auth.createUserWithEmailAndPassword(email, dob);
    const firebaseUser = userCredential.user;

    if (!firebaseUser) throw new Error("Failed to create user");

    // Update Display Name in Auth Profile
    await firebaseUser.updateProfile({ displayName: name });

    // Store extended user data in Firestore
    await db.collection("users").doc(firebaseUser.uid).set({
      uid: firebaseUser.uid,
      name: name,
      usn: usn.toUpperCase(),
      dob: dob,
      role: 'STUDENT',
      createdAt: new Date().toISOString()
    });

    return {
      id: firebaseUser.uid,
      name: name,
      role: UserRole.STUDENT,
      usn: usn.toUpperCase()
    };
  } catch (error: any) {
    console.error("Signup Error:", error);
    if (error.code === 'auth/email-already-in-use') {
      throw new Error("Student with this USN already exists");
    }
    if (error.code === 'auth/weak-password') {
      throw new Error("Date of Birth is too simple/short");
    }
    throw new Error(error.message || "Registration failed");
  }
};

/**
 * Authenticates a chef by checking against the 'chef_codes' collection in Firestore.
 * The document ID must match the entered code.
 */
export const authenticateChef = async (code: string): Promise<User> => {
  try {
    // Look for a document in 'chef_codes' where the ID is the code entered
    const docRef = db.collection('chef_codes').doc(code);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        name: data?.name || 'Master Chef',
        role: UserRole.CHEF
      };
    } else {
      throw new Error("Invalid Master Access Code");
    }
  } catch (error: any) {
    console.error("Chef Login Error:", error);
    // Return the specific error if it's our custom one, otherwise generic
    if (error.message === "Invalid Master Access Code") {
      throw error;
    }
    throw new Error("Verification failed. Check network connection.");
  }
};

/**
 * Signs out the current user from Firebase Auth.
 */
export const logoutUser = async () => {
  try {
    await auth.signOut();
  } catch (error) {
    console.error("Logout Error:", error);
  }
};

/**
 * Fetches user profile from Firestore by UID.
 * Used for session restoration.
 */
export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {
    const doc = await db.collection("users").doc(uid).get();
    if (doc.exists) {
        const data = doc.data();
        return {
            id: uid,
            name: data?.name || "Student",
            role: UserRole.STUDENT,
            usn: data?.usn
        };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};