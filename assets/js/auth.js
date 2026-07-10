/* ============================================================
   auth.js — demo session/role handling (NOT secure, prototype
   only: passwords are stored/compared in plain text in the
   browser). Do not use with real client data.
   ============================================================ */

const LF_SESSION_KEY = "lf_session";

const Auth = {
  login(username, password){
    const user = DB.get("users").find(u => u.username === username && u.password === password);
    if(!user) return null;
    localStorage.setItem(LF_SESSION_KEY, JSON.stringify({ id:user.id, username:user.username, role:user.role, name:user.name, refId:user.refId }));
    return user;
  },
  registerClient(data){
    const users = DB.get("users");
    if(users.some(u => u.username === data.username)){
      return { error: "username_taken" };
    }
    const client = DB.add("clients", {
      name:data.name, civilId:data.civilId, phone:data.phone, email:data.email,
      username:data.username, password:data.password, address:data.address || ""
    });
    const user = DB.add("users", { username:data.username, password:data.password, role:"client", name:data.name, refId:client.id });
    localStorage.setItem(LF_SESSION_KEY, JSON.stringify({ id:user.id, username:user.username, role:user.role, name:user.name, refId:user.refId }));
    return { user, client };
  },
  session(){
    const raw = localStorage.getItem(LF_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  logout(){
    localStorage.removeItem(LF_SESSION_KEY);
  },
  requireRole(roles, loginPath){
    const s = this.session();
    if(!s || !roles.includes(s.role)){
      window.location.href = loginPath;
      return null;
    }
    return s;
  }
};
