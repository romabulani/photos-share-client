import { useEffect } from "react"
import { useQuery, useMutation } from "@apollo/client/react";
import { ROOT_QUERY } from "./App";
import { gql } from '@apollo/client'

const ADD_FAKE_USERS_MUTATION = gql`
    mutation addFakeUsers($count:Int!) {
        addFakeUsers(count:$count) {
            githubLogin
            name
            avatar
        }
    }
`

const NEW_USER_SUBSCRIPTION = gql`
    subscription {
        newUser {
            githubLogin
            name
            avatar
        }
    }
`

const Users = () => {
  const { data, loading, refetch, subscribeToMore } = useQuery(ROOT_QUERY);

  useEffect(() => {
    const unsubscribe = subscribeToMore({
      document: NEW_USER_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev

        const newUser = subscriptionData.data.newUser

        if (prev.allUsers.some(user => user.githubLogin === newUser.githubLogin)) {
          return prev
        }

        return {
          ...prev,
          totalUsers: prev.totalUsers + 1,
          allUsers: [...prev.allUsers, newUser],
        }
      },
    })

    return () => unsubscribe()
  }, [subscribeToMore])

  return (
    <section>
      {loading ? (
        <p>loading users...</p>
      ) : (
        <UserList count={data.totalUsers} users={data.allUsers} refetchUsers={refetch} />
      )}
    </section>
  );
};
const UserList = ({ count, users, refetchUsers }) => {
  const [addFakeUsers] = useMutation(ADD_FAKE_USERS_MUTATION, {
    variables: { count: 1 },
  })

  return (
    <div>
      <h2>{count} Users</h2>
      <button onClick={() => refetchUsers()}>Refetch</button>{' '}
      <button onClick={() => addFakeUsers()}>Add Fake Users</button>
      <ul className="card-list">
        {users.map((user) => (
          <UserListItem
            key={user.githubLogin}
            name={user.name}
            avatar={user.avatar}
          />
        ))}
      </ul>
    </div>
  )
};

const UserListItem = ({ name, avatar }) => (
  <li>
    <img src={avatar} width={40} height={40} alt="" />
    {name}
  </li>
);
export default Users;
