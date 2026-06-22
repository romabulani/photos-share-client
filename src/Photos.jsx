import { useEffect } from "react"
import { gql } from '@apollo/client'
import { useQuery } from "@apollo/client/react"

const API_URL = 'http://localhost:4000'

const ALL_PHOTOS_QUERY = gql`
    query allPhotos {
        totalPhotos
        allPhotos {
            id
            name
            category
            url
            postedBy {
                githubLogin
                name
            }
        }
    }
`

const NEW_PHOTO_SUBSCRIPTION = gql`
    subscription {
        newPhoto {
            id
            name
            category
            url
            postedBy {
                githubLogin
                name
            }
        }
    }
`

const Photos = () => {
    const { data, loading, subscribeToMore } = useQuery(ALL_PHOTOS_QUERY)

    useEffect(() => {
        const unsubscribe = subscribeToMore({
            document: NEW_PHOTO_SUBSCRIPTION,
            updateQuery: (prev, { subscriptionData }) => {
                if (!subscriptionData.data) return prev

                const newPhoto = subscriptionData.data.newPhoto

                if (prev.allPhotos.some(photo => photo.id === newPhoto.id)) {
                    return prev
                }

                return {
                    ...prev,
                    totalPhotos: prev.totalPhotos + 1,
                    allPhotos: [newPhoto, ...prev.allPhotos],
                }
            },
        })

        return () => unsubscribe()
    }, [subscribeToMore])

    if (loading) {
        return <p>loading photos...</p>
    }

    return (
        <section>
            <h2>{data.totalPhotos} Photos</h2>
            <ul className="card-list">
                {data.allPhotos.map(photo => (
                    <li key={photo.id}>
                        <img src={`${API_URL}${photo.url}`} width={40} height={40} alt="" />
                        <div className="photo-meta">
                            <strong>{photo.name}</strong>
                            <span className="category">
                                {photo.category} — posted by {photo.postedBy.name}
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Photos
