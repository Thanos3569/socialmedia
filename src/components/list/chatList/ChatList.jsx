import { useEffect, useState } from "react";
import "./chatList.css";
import AddUser from "./addUser";
import { useUserStore } from "../../../lib/userStore";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useChatStore } from "../../../lib/chatStore";
import { toast } from "react-toastify";

const ChatList = () => {
  const [chats, setChats] = useState([]);
  const [addMode, setAddMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState(""); // ✅ Defined input state

  const { currentUser } = useUserStore();
  const { chatId, changeChat } = useChatStore();
  console.log(chatId);

  useEffect(() => {
    if (!currentUser || !currentUser.id) {
      console.warn("User is not logged in or ID is missing");
      return;
    }

    const unsub = onSnapshot(doc(db, "userchats", currentUser.id), async (res) => {
      if (!res.exists()) {
        console.warn("No chat data found for user:", currentUser.id);
        setChats([]); 
        setLoading(false);
        return;
      }

      const items = res.data()?.chats || [];
      const promises = items.map(async (item) => {
        const userDocRef = doc(db, "users", item.receiverId);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
          console.warn("User document does not exist:", item.receiverId);
          return null;
        }

        const user = userDocSnap.data();
        return { ...item, user };
      });

      const chatData = await Promise.all(promises);
      setChats(chatData.filter((chat) => chat !== null).sort((a, b) => b.updatedAt - a.updatedAt));
      setLoading(false);
    });

    return () => unsub();
  }, [currentUser?.id]);

  const handleSelect = async (chat) => {
    const userChats = chats.map((item) => {
      const { user, ...rest } = item;
      return rest;
    });

    const chatIndex = userChats.findIndex((item) => item.chatId === chat.chatId);

    if (chatIndex !== -1) {
      userChats[chatIndex].isSeen = true;

      const userChatsRef = doc(db, "userchats", currentUser.id);

      try {
        await updateDoc(userChatsRef, {
          chats: userChats,
        });
        changeChat(chat.chatId, chat.user);
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const filteredChats = chats.filter((c) =>
    c?.user?.username?.toLowerCase().includes(input.toLowerCase())
  );

  return (
    <div className="chatList">
      <div className="search">
        <div className="searchBar">
          <img src="search.png" alt="Search Icon" />
          <input
            type="text"
            placeholder="Search"
            value={input}
            onChange={(e) => setInput(e.target.value)} // ✅ Added onChange
          />
        </div>
        <img
          src={addMode ? "./minus.png" : "./plus.png"}
          alt="Add Chat"
          className="add"
          onClick={() => setAddMode((prev) => !prev)}
        />
      </div>

      {loading ? (
        <p>Loading chats...</p>
      ) : filteredChats.length > 0 ? (
        filteredChats.map((chat) => (
          <div
            className="item"
            key={chat.chatId}
            onClick={() => handleSelect(chat)}
            style={{
              backgroundColor: chat?.isSeen ? "transparent" : "#5183fe",
            }}
          >
            <img src={chat.user.blocked.includes(currentUser.id) ? "./avatar.png" : chat.user.avatar || "./avatar.png"} alt="User Avatar" />
            <div className="texts">
              <span>{chat.user.blocked.includes(currentUser.id) ? "User" : chat.user.username}</span>
              <p>{chat.lastMessage || "No messages yet"}</p>
            </div>
          </div>
        ))
      ) : (
        <p>No chats available</p>
      )}

      {addMode && <AddUser />}
    </div>
  );
};

export default ChatList;
