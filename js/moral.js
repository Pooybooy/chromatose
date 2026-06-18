const Moral = {
    score: 0,

    addRestorer() {
        this.score += 1;
    },

    addDevourer() {
        this.score -= 1;
    },

    getPath() {
        if (this.score > 0) return 'restorer';
        if (this.score < 0) return 'devourer';
        return 'neutral';
    }
};
