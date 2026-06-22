import { useState } from 'react'
import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'

const CATEGORIES = ['SELFIE', 'PORTRAIT', 'ACTION', 'LANDSCAPE', 'GRAPHIC']
const MAX_FILE_SIZE = 10_000_000
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

const POST_PHOTO_MUTATION = gql`
    mutation postPhoto($input: PostPhotoInput!, $file: Upload!) {
        postPhoto(input: $input, file: $file) {
            id
            name
            category
            description
        }
    }
`

const PostPhoto = () => {
    const [name, setName] = useState('')
    const [category, setCategory] = useState('PORTRAIT')
    const [description, setDescription] = useState('')
    const [file, setFile] = useState(null)
    const [fileError, setFileError] = useState('')

    const [postPhoto, { loading, error }] = useMutation(POST_PHOTO_MUTATION)

    const onFileChange = (event) => {
        const selected = event.target.files[0]
        setFile(null)
        setFileError('')

        if (!selected) return

        if (!ALLOWED_TYPES.includes(selected.type)) {
            setFileError('Only JPEG, PNG, GIF, or WebP images are allowed')
            return
        }

        if (selected.size > MAX_FILE_SIZE) {
            setFileError('Image must be smaller than 10MB')
            return
        }

        setFile(selected)
    }

    const submit = (event) => {
        event.preventDefault()

        const trimmedName = name.trim()
        if (!trimmedName || !file) return

        postPhoto({
            variables: {
                input: { name: trimmedName, category, description: description.trim() },
                file
            }
        }).then(() => {
            setName('')
            setCategory('PORTRAIT')
            setDescription('')
            setFile(null)
            event.target.reset()
        })
    }

    return (
        <form className="post-photo-form" onSubmit={submit}>
            <h2>Post a Photo</h2>

            <label>
                Name
                <input
                    type="text"
                    value={name}
                    maxLength={100}
                    required
                    onChange={(event) => setName(event.target.value)}
                />
            </label>

            <label>
                Category
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    {CATEGORIES.map((value) => (
                        <option key={value} value={value}>{value}</option>
                    ))}
                </select>
            </label>

            <label>
                Description
                <textarea
                    value={description}
                    maxLength={1000}
                    onChange={(event) => setDescription(event.target.value)}
                />
            </label>

            <label>
                Photo
                <input
                    type="file"
                    accept={ALLOWED_TYPES.join(',')}
                    required
                    onChange={onFileChange}
                />
            </label>

            {fileError && <p className="form-error">{fileError}</p>}

            <button type="submit" disabled={loading || !name.trim() || !file}>
                {loading ? 'Posting...' : 'Post Photo'}
            </button>

            {error && <p className="form-error">{error.message}</p>}
        </form>
    )
}

export default PostPhoto
