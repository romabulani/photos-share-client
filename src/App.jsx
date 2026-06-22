import { useEffect } from 'react'
import { gql } from '@apollo/client'
import { useQuery, useMutation } from '@apollo/client/react'
import Users from './Users'
import Photos from './Photos'
import PostPhoto from './PostPhoto'
import AuthorizedUser from './AuthorizedUser'
import './App.css'

export const ROOT_QUERY = gql`
    query allUsers {
        totalUsers
        allUsers {
            githubLogin
            name
            avatar
        }
    }
`

const ME_QUERY = gql`
    query me {
        me {
            githubLogin
            name
            avatar
        }
    }
`

const GITHUB_AUTH_MUTATION = gql`
    mutation githubAuth($code: String!) {
        githubAuth(code: $code) {
            token
            user {
                githubLogin
                name
                avatar
            }
        }
    }
`

const CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID
const REDIRECT_URI = window.location.origin

const App = () => {
    const { data, loading, refetch } = useQuery(ME_QUERY)
    const [githubAuth] = useMutation(GITHUB_AUTH_MUTATION)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')

        if (code) {
            githubAuth({ variables: { code } }).then(({ data }) => {
                localStorage.setItem('token', data.githubAuth.token)
                window.history.replaceState({}, document.title, REDIRECT_URI)
                refetch()
            })
        }
    }, [])

    if (loading) {
        return <p>loading...</p>
    }

    const logout = () => {
        localStorage.removeItem('token')
        window.location.href = REDIRECT_URI
    }

    return data?.me
        ? (
            <div>
                <h1>Photo Share</h1>
                <AuthorizedUser user={data.me} onLogout={logout} />
                <section>
                    <PostPhoto />
                </section>
                <Users />
                <Photos />
            </div>
        )
        : <UnauthorizedUser />
}

const UnauthorizedUser = () => (
    <div>
        <h1>Photo Share</h1>
        <a
            className="signin-link"
            href={`https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=user&redirect_uri=${REDIRECT_URI}`}
        >
            Sign In with Github
        </a>
    </div>
)

export default App
