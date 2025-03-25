import { useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { auth, db } from "../../lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { createUserWithEmailAndPassword ,signInWithEmailAndPassword} from "firebase/auth";
import "./login.css";

const Login = () => {
    const [avatar, setAvatar] = useState({
        file: null,
        url: ""
    });

    const [loading,setLoading] = useState(false)

    const handelAvatar = e => {
        if (e.target.files[0]) {
            setAvatar({
                file: e.target.files[0],
                url: URL.createObjectURL(e.target.files[0])
            });
        }
    };

    const handelRegister = async (e) => {
        e.preventDefault();
        setLoading(true)
        const formData = new FormData(e.target); 

        const { username, email, password } = Object.fromEntries(formData);

        try {
            const res = await createUserWithEmailAndPassword(auth, email, password);

            // const imgUrl = await upload(avatar.file);
            await setDoc(doc(db, "users", res.user.uid), {
                username,
                email,
                // avatar: imgUrl,
                id: res.user.uid,
                blocked: [],
            });
            await setDoc(doc(db, "userschats", res.user.uid), {
                chats: [],
            });

            toast.success("Account created you can login now!");
        } catch (err) {
            console.log(err);
            toast.error(err.message);
        }finally{
            setLoading(false)
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target); 

        const { email, password } = Object.fromEntries(formData);
        try {
            await signInWithEmailAndPassword(auth,email,password)
            
        } catch (err) {
            console.log(err)
            toast.error(err.message)
            
        }
        finally{
            setLoading(false)
        }
    };

    return (
        <div className='login'>
            <div className="item">
                <h2>Welcome</h2>
                <form onSubmit={handleLogin}>
                    <input type="text" placeholder="email" name="email" />
                    <input type="password" placeholder="password" name="password" />
                    <button disabled={loading}>{loading ? "Loading" : "Sign in"}</button>
                </form>
            </div>
            <div className="seperator"></div>
            <div className="item">
                <h2>Create an Account</h2>
                <form onSubmit={handelRegister}>
                    <label htmlFor="file">
                        <img src={avatar.url || "./avatar.png"} alt="" />
                        Upload an image
                    </label>
                    <input type="file" id="file" style={{ display: "none" }} onChange={handelAvatar} />
                    <input type="text" placeholder="Username" name="username" />
                    <input type="email" placeholder="email" name="email" />
                    <input type="password" placeholder="password" name="password" />
                    <button disabled={loading}>{loading ? "Loading" : "SignUp"}</button>
                </form>
            </div>
            <ToastContainer  position="top-right" autoClose={3000} />
        </div>
  )
}

export default Login;
