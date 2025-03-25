import { useState } from "react";
import { 
  arrayUnion, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  serverTimestamp, 
  setDoc, 
  updateDoc, 
  where 
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import "./addUser.css";
import { useUserStore } from "../../../lib/userStore";
import { toast } from "react-toastify"; // ✅ Import toast
import "react-toastify/dist/ReactToastify.css"; // ✅ Import toast styles

const AddUser = () => {
  const [user, setUser] = useState(null);
  const { currentUser } = useUserStore();

  const handleSearch = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get("username");

    try {
      const userRef = collection(db, "users");
      const q = query(userRef, where("username", "==", username));
      const querySnapShot = await getDocs(q);

      if (!querySnapShot.empty) {
        setUser(querySnapShot.docs[0].data());
      } else {
        setUser(null);
        toast.error("❌ User not found!"); // ❌ Notify if user not found
      }
    } catch (err) {
      console.error("Error searching user:", err);
      toast.error("⚠️ Error searching user!"); // ❌ Notify error
    }
  };

  const handleAdd = async () => {
    if (!currentUser || !user) {
      toast.warn("⚠️ Select a user first!"); // ⚠️ Warn if user isn't selected
      return;
    }

    try {
      const chatRef = collection(db, "chats");
      const userChatsRef = collection(db, "userchats");

      // Check if userchats document exists for both users
      const currentUserChatsRef = doc(userChatsRef, currentUser.id);
      const receiverChatsRef = doc(userChatsRef, user.id);

      const currentUserChatsSnap = await getDoc(currentUserChatsRef);
      const receiverChatsSnap = await getDoc(receiverChatsRef);

      // Create the userchats document if it doesn't exist
      if (!currentUserChatsSnap.exists()) {
        await setDoc(currentUserChatsRef, { chats: [] });
      }
      if (!receiverChatsSnap.exists()) {
        await setDoc(receiverChatsRef, { chats: [] });
      }

      // Check if the chat already exists
      const currentUserChats = currentUserChatsSnap.data()?.chats || [];
      const existingChat = currentUserChats.find(chat => chat.receiverId === user.id);

      if (existingChat) {
        toast.warn("⚠️ Chat already exists! No need to add a new one."); // ⚠️ Warn if chat exists
        return;
      }

      // Create new chat document
      const newChatRef = doc(chatRef);
      await setDoc(newChatRef, {
        createdAt: serverTimestamp(),
        messages: [],
      });

      // Update userchats for both users
      const chatData = {
        chatId: newChatRef.id,
        lastMessage: "",
        receiverId: user.id,
        updatedAt: Date.now(),
      };

      await updateDoc(currentUserChatsRef, {
        chats: arrayUnion(chatData),
      });

      await updateDoc(receiverChatsRef, {
        chats: arrayUnion({
          ...chatData,
          receiverId: currentUser.id,
        }),
      });

      toast.success("✅ User added successfully! 🎉"); 
    } catch (err) {
      console.error("Error adding user:", err);
      toast.error("❌ Error adding user!"); 
    }
  };

  return (
    <div className="addUser">
      <form onSubmit={handleSearch}>
        <input type="text" placeholder="Username" name="username" />
        <button>Search</button>
      </form>
      {user && (
        <div className="user">
          <div className="detail">
            <img src={user.avatar || "./avatar.png"} alt="User Avatar" />
            <span>{user.username}</span>
          </div>
          <button onClick={handleAdd}>Add User</button>
        </div>
      )}
    </div>
  );
};

export default AddUser;
