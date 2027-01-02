import { Chip, type CoverPicture, Glass, Note, Title, Wire } from '../cover-parts';

const models = ['Linear Regression', 'Random Forest', 'XGBoost'];

function Picture() {
  return (
    <>
      <Glass x={32} y={222} w={212} h={144}>
        <Title x={58} y={272}>
          Trip records
        </Title>
        <Note x={58} y={306}>
          NYC Yellow Taxi
        </Note>
        <Note x={58} y={332}>
          January 2016
        </Note>
      </Glass>

      <Glass x={284} y={222} w={212} h={144}>
        <Title x={310} y={272}>
          Prepare
        </Title>
        <Note x={310} y={306}>
          Clean · Encode
        </Note>
        <Note x={310} y={332}>
          Treat outliers
        </Note>
      </Glass>

      {models.map((model, index) => (
        <Chip key={model} label={model} x={540} y={150 + index * 116} w={196} h={56} />
      ))}

      <Glass x={780} y={222} w={148} h={144}>
        <Title x={808} y={282}>
          R²
        </Title>
        <Title x={808} y={330}>
          RMSE
        </Title>
      </Glass>

      <Wire from={[244, 294]} to={[284, 294]} />
      {models.map((model, index) => (
        <g key={model}>
          <Wire from={[496, 294]} to={[540, 178 + index * 116]} />
          <Wire from={[736, 178 + index * 116]} to={[780, 270 + index * 24]} />
        </g>
      ))}
    </>
  );
}

export const tripDuration: CoverPicture = {
  tone: 'sky',
  about:
    'NYC Yellow Taxi trip records are prepared, then three regression models are compared using R² and RMSE.',
  Picture,
};
