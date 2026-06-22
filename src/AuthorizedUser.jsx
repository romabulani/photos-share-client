const AuthorizedUser = ({ user, onLogout }) => (
    <div className="signed-in-bar">
        <img src={user.avatar} width={40} height={40} alt="" />
        <span>Signed in as {user.name}</span>
        <button onClick={onLogout}>Logout</button>
    </div>
)

export default AuthorizedUser
