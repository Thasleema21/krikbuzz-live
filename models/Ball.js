import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema({
    matchId: {
        type: String,
        required: true
    },
    sequence: {
        type: Number,
        required: true
    },
    overNumber: {
        type: Number,
        required: true
    },
    ballNumber: {
        type: Number,
        required: true
    },
    runs: {
        type: Number,
        default: 0
    },
    extras: {
        type: Number,
        default: 0
    },
    isLegal: {
        type: Boolean,
        default: true
    },
    wicket: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

ballSchema.index({ matchId: 1, sequence: 1 }, { unique: true });

const Ball = mongoose.model('Ball', ballSchema);

export default Ball;