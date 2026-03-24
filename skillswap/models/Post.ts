import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IComment {
    userId: mongoose.Types.ObjectId;
    text: string;
    createdAt: Date;
}

export interface IPost extends Document {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    text: string;
    likes: mongoose.Types.ObjectId[];
    comments: IComment[];
    createdAt: Date;
    updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
            required: [true, 'Please provide comment text'],
            trim: true,
        },
    },
    { _id: true, timestamps: true }
);

const PostSchema = new Schema<IPost>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
            required: [true, 'Please provide post text'],
            trim: true,
        },
        likes: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        comments: [CommentSchema],
    },
    {
        timestamps: true,
    }
);

if (mongoose.models.Post) {
    delete mongoose.models.Post;
}

const Post: Model<IPost> = mongoose.model<IPost>('Post', PostSchema);

export default Post;
