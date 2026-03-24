import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IReview extends Document {
    _id: mongoose.Types.ObjectId;
    reviewerId: mongoose.Types.ObjectId;
    revieweeId: mongoose.Types.ObjectId;
    rating: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
    {
        reviewerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        revieweeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        rating: {
            type: Number,
            required: [true, 'Please provide a rating between 1 and 5'],
            min: 1,
            max: 5,
        },
        text: {
            type: String,
            required: [true, 'Please provide a review text'],
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

ReviewSchema.index({ revieweeId: 1, createdAt: -1 });
ReviewSchema.index({ reviewerId: 1, revieweeId: 1 }, { unique: true }); // A user can only review another user once

if (mongoose.models.Review) {
    delete mongoose.models.Review;
}

const Review: Model<IReview> = mongoose.model<IReview>('Review', ReviewSchema);

export default Review;
