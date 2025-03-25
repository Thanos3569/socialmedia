import "./detail.css"
import { auth } from "../../lib/firebase"
import { useUserStore } from "../../lib/userStore";
import { useChatStore } from "../../lib/chatStore";
const Detail = () => {

  const { chatId, user, isCurrentUserBlocked, isReceiverBlocked, changeBlock, resetChat } =
  useChatStore();
  const { currentUser } = useUserStore();

  const handleBlock =async()=>{
      if(!user) return ;
      
      const userDocRef=doc(db,"users",currentUser.id);

      try{
          await updateDoc(userDocRef,{
              blocked: isReceiverBlocked ? arrayRemove(user.id) : arrayUnion(user.id),
          });
          changeBlock();
      }
      catch(error){
          toast.error(error.message);
      }

  }
  const handleLogout = () => {
      auth.signOut();
      resetChat()
    };
  return (
    <div className="detail">
      <div className="user">
        <img src={user?.avatar || "./avatar.png"} alt="" />
        <h2>{user?.username}</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</p>
      </div>
      <div className="info">
        <div className="option">
          <div className="title">
            <span>Chat Settings</span>
            <img src="./arrowUp.png" alt="" />
          </div>
        </div>
        <div className="option">
          <div className="title">
            <span>Privacy & Help</span>
            <img src="./arrowUp.png" alt="" />
          </div>
        </div>
        <div className="option">
          <div className="title">
            <span>Shared Photos</span>
            <img src="./arrowDown.png" alt="" />
          </div>
          <div className="photos">
            <div className="photoItem">
              <div className="photoDetail">
              <img src="data:image/webp;base64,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" alt="" />
              <span>2024</span>
              </div>
             
              <img src="./download.png" alt="" className="icon" />
            </div>
           
          
           
           
            <div className="photoItem">
              <div className="photoDetail">
              <img src="./bgg.jpg" alt="" />
              <span>2024</span>
              </div>
             
              <img src="./download.png" alt="" className="icon" />
            </div>
            <div className="photoItem">
              <div className="photoDetail">
              <img src="./bgg.jpg" alt="" />
              <span>2024</span>
              </div>
             
              <img src="./download.png" alt="" className="icon" />
            </div>
           
          </div>
        </div>
        <div className="option">
          <div className="title">
            <span>Shared Files</span>
            <img src="./arrowUp.png" alt="" />
          </div>
        </div>
        <button onClick={handleBlock}>
                    {isCurrentUserBlocked
                        ? "You are Blocked!"
                        : isReceiverBlocked
                        ? "User blocked"
                        : "Block User"}
                </button>
        <button className="logout" onClick={()=>auth.signOut()}>Logout</button>
      </div>
    </div>
  )
}

export default Detail