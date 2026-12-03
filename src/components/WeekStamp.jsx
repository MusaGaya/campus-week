import React from 'react';

// Class component example. componentDidMount is a React lifecycle method.
export default class WeekStamp extends React.Component {
  componentDidMount() {
    this.mountedAt = new Date();
  }

  render() {
    const { weekNumber } = this.props;
    return (
      <div className="week-stamp" title="Current week of the year">
        <span className="stamp-top">WEEK OF</span>
        <strong className="stamp-number">{weekNumber}</strong>
        <span className="stamp-bottom">THE YEAR</span>
      </div>
    );
  }
}